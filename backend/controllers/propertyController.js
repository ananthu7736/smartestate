const { Property, PropertyImage, Seller, Buyer, Wishlist, Recommendation } = require('../models');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');

const getProperties = async (req, res) => {
  try {
    const {
      search,
      city,
      state,
      minPrice,
      maxPrice,
      type,
      bedrooms,
      bathrooms,
      minArea,
      maxArea,
      amenities,
      sellerId
    } = req.query;

    const where = { status: 'approved' }; // default only show approved

    if (sellerId) {
      // Resolve seller profile by either Seller.id or User.id (which the frontend passes)
      const seller = await Seller.findOne({
        where: {
          [Op.or]: [
            { id: sellerId },
            { userId: sellerId }
          ]
        }
      });
      where.sellerId = seller ? seller.id : sellerId;
      delete where.status; // Sellers can view all their listings (pending/rejected/approved)
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } },
        { state: { [Op.like]: `%${search}%` } }
      ];
    }

    if (city) where.city = { [Op.like]: `%${city}%` };
    if (state) where.state = { [Op.like]: `%${state}%` };

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }

    if (type) where.type = type;
    if (bedrooms) where.bedrooms = parseInt(bedrooms);
    if (bathrooms) where.bathrooms = parseInt(bathrooms);

    if (minArea || maxArea) {
      where.areaSize = {};
      if (minArea) where.areaSize[Op.gte] = parseInt(minArea);
      if (maxArea) where.areaSize[Op.lte] = parseInt(maxArea);
    }

    // Filters for amenities: amenities is comma-separated string e.g. "Pool,Gym"
    if (amenities) {
      const amenitiesList = amenities.split(',');
      where[Op.and] = amenitiesList.map(amenity => ({
        amenities: { [Op.like]: `%${amenity}%` }
      }));
    }

    const properties = await Property.findAll({
      where,
      include: [
        { model: PropertyImage, as: 'images' },
        { model: Seller, attributes: ['name', 'phone', 'companyName', 'rating'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json(properties);
  } catch (error) {
    console.error('Fetch properties error:', error);
    return res.status(500).json({ message: 'Server error fetching properties', error: error.message });
  }
};

const getPropertyDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByPk(id, {
      include: [
        { model: PropertyImage, as: 'images' },
        { model: Seller, attributes: ['id', 'name', 'phone', 'companyName', 'rating'] }
      ]
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Increment views
    property.viewsCount += 1;
    await property.save();

    return res.json(property);
  } catch (error) {
    console.error('Fetch property details error:', error);
    return res.status(500).json({ message: 'Server error fetching details', error: error.message });
  }
};

const createProperty = async (req, res) => {
  try {
    if (req.user.role !== 'seller') {
      return res.status(403).json({ message: 'Only sellers can add properties' });
    }

    const {
      title,
      type,
      description,
      price,
      address,
      city,
      state,
      amenities,
      bedrooms,
      bathrooms,
      areaSize,
      latitude,
      longitude
    } = req.body;

    if (!title || !type || !description || !price || !address || !city || !state || !areaSize) {
      return res.status(400).json({ message: 'All required property fields must be provided' });
    }

    const property = await Property.create({
      title,
      type,
      description,
      price: parseFloat(price),
      address,
      city,
      state,
      amenities: JSON.stringify(amenities || []),
      bedrooms: bedrooms ? parseInt(bedrooms) : 0,
      bathrooms: bathrooms ? parseInt(bathrooms) : 0,
      areaSize: parseInt(areaSize),
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      sellerId: req.seller.id,
      status: 'pending', // Requires admin approval
      availability: 'available'
    });

    // Handle files if uploaded
    if (req.files && req.files.length > 0) {
      const imageRecords = req.files.map(file => ({
        propertyId: property.id,
        imageUrl: `/uploads/${file.filename}`
      }));
      await PropertyImage.bulkCreate(imageRecords);
    }

    const fullProperty = await Property.findByPk(property.id, {
      include: [{ model: PropertyImage, as: 'images' }]
    });

    // Notify admins of a new pending property
    const { io } = require('../server');
    if (io) {
      io.emit('newPendingListing', {
        id: fullProperty.id,
        title: fullProperty.title,
        price: fullProperty.price
      });
    }

    return res.status(201).json(fullProperty);
  } catch (error) {
    console.error('Create property error:', error);
    return res.status(500).json({ message: 'Server error creating property', error: error.message });
  }
};

const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByPk(id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Authorization check: Only owner (seller) or admin can edit
    if (req.user.role === 'seller' && property.sellerId !== req.seller.id) {
      return res.status(403).json({ message: 'You do not own this listing' });
    }

    const {
      title,
      type,
      description,
      price,
      address,
      city,
      state,
      amenities,
      bedrooms,
      bathrooms,
      areaSize,
      latitude,
      longitude,
      status,
      availability
    } = req.body;

    if (title) property.title = title;
    if (type) property.type = type;
    if (description) property.description = description;
    if (price) property.price = parseFloat(price);
    if (address) property.address = address;
    if (city) property.city = city;
    if (state) property.state = state;
    if (amenities) property.amenities = JSON.stringify(amenities);
    if (bedrooms !== undefined) property.bedrooms = parseInt(bedrooms);
    if (bathrooms !== undefined) property.bathrooms = parseInt(bathrooms);
    if (areaSize !== undefined) property.areaSize = parseInt(areaSize);
    if (latitude !== undefined) property.latitude = parseFloat(latitude);
    if (longitude !== undefined) property.longitude = parseFloat(longitude);
    if (availability) property.availability = availability;

    // Only admin can change status directly via general edit (or separate approval endpoint)
    if (status && req.user.role === 'admin') {
      property.status = status;
    } else if (req.user.role === 'seller') {
      // If a seller edits it, standard flow resets it to pending approval
      property.status = 'pending';
    }

    await property.save();

    // Handle files if uploaded
    if (req.files && req.files.length > 0) {
      const imageRecords = req.files.map(file => ({
        propertyId: property.id,
        imageUrl: `/uploads/${file.filename}`
      }));
      await PropertyImage.bulkCreate(imageRecords);
    }

    const updated = await Property.findByPk(id, {
      include: [{ model: PropertyImage, as: 'images' }]
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update property error:', error);
    return res.status(500).json({ message: 'Server error updating property', error: error.message });
  }
};

const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByPk(id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (req.user.role === 'seller' && property.sellerId !== req.seller.id) {
      return res.status(403).json({ message: 'You do not own this listing' });
    }

    // Delete associated images from uploads directory
    const images = await PropertyImage.findAll({ where: { propertyId: id } });
    images.forEach(img => {
      if (img.imageUrl.startsWith('/uploads/')) {
        const filePath = path.join(__dirname, '..', img.imageUrl);
        fs.unlink(filePath, (err) => {
          if (err) console.error('Failed to delete file:', filePath, err.message);
        });
      }
    });

    await property.destroy();
    return res.json({ message: 'Property listing deleted successfully' });
  } catch (error) {
    console.error('Delete property error:', error);
    return res.status(500).json({ message: 'Server error deleting property', error: error.message });
  }
};

// AI/Smart recommendation scoring algorithm
const getRecommendations = async (req, res) => {
  try {
    if (req.user.role !== 'buyer') {
      return res.status(403).json({ message: 'Only buyers can fetch personalized recommendations' });
    }

    const buyer = req.buyer;
    if (!buyer) {
      return res.json([]);
    }

    const userPrefs = buyer.preferences ? JSON.parse(buyer.preferences) : [];
    const userLocations = buyer.locationInterests ? JSON.parse(buyer.locationInterests) : [];
    const budgetMin = parseFloat(buyer.budgetMin) || 0;
    const budgetMax = parseFloat(buyer.budgetMax) || 100000000;

    // 1. Fetch wishlist to extract categories and properties
    const wishlists = await Wishlist.findAll({
      where: { buyerId: buyer.id },
      include: [{ model: Property }]
    });
    const wishlistedPropertyIds = wishlists.map(w => w.propertyId);

    // Extract preferred types from wishlist
    const wishlistedTypes = wishlists.map(w => w.Property?.type).filter(Boolean);
    const wishlistedCities = wishlists.map(w => w.Property?.city).filter(Boolean);

    // Fetch all active, approved properties, excluding ones they've wishlisted
    const whereClause = {
      status: 'approved',
      availability: 'available'
    };
    if (wishlistedPropertyIds.length > 0) {
      whereClause.id = { [Op.notIn]: wishlistedPropertyIds };
    }

    const properties = await Property.findAll({
      where: whereClause,
      include: [{ model: PropertyImage, as: 'images' }]
    });

    // 2. Score each property
    const scoredProperties = properties.map(property => {
      let score = 0;

      // Type matching
      if (userPrefs.includes(property.type)) score += 30;
      if (wishlistedTypes.includes(property.type)) score += 20;

      // Location matching
      if (userLocations.includes(property.city) || userLocations.includes(property.state)) score += 35;
      if (wishlistedCities.includes(property.city)) score += 25;

      // Budget matching
      const price = parseFloat(property.price);
      if (price >= budgetMin && price <= budgetMax) {
        score += 35;
      } else {
        // Partial score for being close to budget (within 20%)
        const marginMin = budgetMin * 0.8;
        const marginMax = budgetMax * 1.2;
        if (price >= marginMin && price <= marginMax) {
          score += 15;
        }
      }

      return {
        property,
        score
      };
    });

    // 3. Sort by score descending, filter out low scores (e.g. <= 0), and return top 6
    const recommendations = scoredProperties
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => ({
        ...item.property.get({ plain: true }),
        matchScore: item.score
      }));

    return res.json(recommendations);
  } catch (error) {
    console.error('Recommendations error:', error);
    return res.status(500).json({ message: 'Server error generating recommendations', error: error.message });
  }
};

const getSimilarProperties = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByPk(id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const similar = await Property.findAll({
      where: {
        status: 'approved',
        availability: 'available',
        id: { [Op.ne]: property.id },
        [Op.or]: [
          { type: property.type },
          { city: property.city }
        ]
      },
      include: [{ model: PropertyImage, as: 'images' }],
      limit: 4
    });

    return res.json(similar);
  } catch (error) {
    console.error('Similar properties error:', error);
    return res.status(500).json({ message: 'Server error fetching similar properties', error: error.message });
  }
};

module.exports = {
  getProperties,
  getPropertyDetails,
  createProperty,
  updateProperty,
  deleteProperty,
  getRecommendations,
  getSimilarProperties
};
