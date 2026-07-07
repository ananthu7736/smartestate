import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { PropertyService, Property } from '../services/property.service';
import { InquiryService, Inquiry } from '../services/inquiry.service';
import { ToastService } from '../services/toast.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 class="fw-bold mb-0">Seller Analytics & Listings</h2>
          <p class="text-muted mb-0">Create Listings, review inquiries, and track view counts.</p>
        </div>
        <button class="btn btn-primary-custom rounded-pill" (click)="openAddModal()">
          <i class="bi bi-house-add me-1"></i> Add New Property
        </button>
      </div>

      <!-- Stat Cards -->
      <div class="row g-3 mb-5">
        <div class="col-md-3 col-sm-6">
          <div class="glass-card p-4 shadow-sm text-center">
            <h5 class="text-muted small fw-bold text-uppercase">Total Listings</h5>
            <h2 class="fw-extrabold text-primary mb-0">{{ stats.totalListings }}</h2>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="glass-card p-4 shadow-sm text-center">
            <h5 class="text-muted small fw-bold text-uppercase">Active Approved</h5>
            <h2 class="fw-extrabold text-success mb-0">{{ stats.activeListings }}</h2>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="glass-card p-4 shadow-sm text-center">
            <h5 class="text-muted small fw-bold text-uppercase">Inquiries</h5>
            <h2 class="fw-extrabold text-warning mb-0">{{ stats.inquiriesCount }}</h2>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="glass-card p-4 shadow-sm text-center">
            <h5 class="text-muted small fw-bold text-uppercase">Property Views</h5>
            <h2 class="fw-extrabold text-info mb-0">{{ stats.propertyViews }}</h2>
          </div>
        </div>
      </div>

      <!-- Tabs and Tables -->
      <div class="row g-4">
        <div class="col-12">
          <div class="glass-card p-4 shadow-sm">
            <ul class="nav nav-tabs mb-3 gap-2 border-bottom-0">
              <li class="nav-item">
                <button class="nav-link px-4 fw-bold active border-0 rounded-pill" [class.bg-primary]="activeTab === 'listings'" [class.text-white]="activeTab === 'listings'" (click)="activeTab = 'listings'">My Listings</button>
              </li>
              <li class="nav-item">
                <button class="nav-link px-4 fw-bold border-0 rounded-pill" [class.bg-primary]="activeTab === 'inquiries'" [class.text-white]="activeTab === 'inquiries'" (click)="activeTab = 'inquiries'">Inquiries Received</button>
              </li>
            </ul>

            <!-- Listings Tab -->
            @if (activeTab === 'listings') {
              @if (loadingListings()) {
                <div class="text-center py-5">
                  <div class="spinner-border text-primary" role="status"></div>
                </div>
              } @else if (myListings().length === 0) {
                <div class="text-center py-5 text-muted">
                  <i class="bi bi-house-slash fs-1 d-block mb-2"></i>
                  No properties uploaded yet. Click "Add New Property" to start.
                </div>
              } @else {
                <div class="table-responsive">
                  <table class="table align-middle">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Type</th>
                        <th>Price</th>
                        <th>Views</th>
                        <th>Status</th>
                        <th>Availability</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (prop of myListings(); track prop.id) {
                        <tr>
                          <td>
                            <div class="d-flex align-items-center gap-2">
                              <img [src]="prop.images && prop.images.length > 0 ? 'http://localhost:5000' + prop.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=80&q=80'" class="rounded" style="width: 50px; height: 50px; object-fit: cover;" alt="Thumb">
                              <span class="fw-bold">{{ prop.title }}</span>
                            </div>
                          </td>
                          <td>{{ prop.type }}</td>
                          <td>₹{{ prop.price | number }}</td>
                          <td><i class="bi bi-eye"></i> {{ prop.viewsCount }}</td>
                          <td>
                            <span class="badge" [ngClass]="{
                              'bg-warning': prop.status === 'pending',
                              'bg-success': prop.status === 'approved',
                              'bg-danger': prop.status === 'rejected'
                            }">{{ prop.status }}</span>
                          </td>
                          <td>
                            <select class="form-select form-select-sm" style="width: 120px;" [(ngModel)]="prop.availability" (change)="changeAvailability(prop)">
                              <option value="available">Available</option>
                              <option value="sold">Sold</option>
                              <option value="rented">Rented</option>
                            </select>
                          </td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-outline-primary rounded-pill me-1" (click)="openEditModal(prop)">Edit</button>
                            <button class="btn btn-sm btn-outline-danger rounded-pill" (click)="deleteListing(prop.id!)">Delete</button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            }

            <!-- Inquiries Tab -->
            @if (activeTab === 'inquiries') {
              @if (inquiries().length === 0) {
                <div class="text-center py-5 text-muted">
                  <i class="bi bi-chat-left-dots fs-1 d-block mb-2"></i>
                  No inquiries received on your properties.
                </div>
              } @else {
                <div class="table-responsive">
                  <table class="table">
                    <thead>
                      <tr>
                        <th>Property</th>
                        <th>Buyer Info</th>
                        <th>Message</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (inq of inquiries(); track inq.id) {
                        <tr>
                          <td><span class="fw-bold">{{ inq.Property?.title }}</span></td>
                          <td>
                            <strong>{{ inq.name }}</strong><br>
                            <span class="small text-muted">{{ inq.email }}</span><br>
                            <span class="small text-muted">{{ inq.phone || 'N/A' }}</span>
                          </td>
                          <td><span class="small text-muted">{{ inq.message }}</span></td>
                          <td>{{ inq.createdAt | date:'shortDate' }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            }
          </div>
        </div>
      </div>

      <!-- Add/Edit Property Modal Mock/Card Overlay (Pure HTML/CSS Modal since we are not using bootstrap JS modals directly for simplicity) -->
      @if (showModal()) {
        <div class="modal-backdrop fade show"></div>
        <div class="modal d-block animate-fade-in" tabindex="-1" role="dialog" style="top: 5%;">
          <div class="modal-dialog modal-lg" role="document">
            <div class="modal-content glass-card p-4 shadow-lg text-dark bg-white" style="border-radius: var(--border-radius-lg);">
              <div class="modal-header border-0 pb-0">
                <h5 class="modal-title fw-bold">{{ isEditMode() ? 'Edit Listing Details' : 'Register New Sustainable Property' }}</h5>
                <button type="button" class="btn-close" (click)="closeModal()" aria-label="Close"></button>
              </div>
              <div class="modal-body">
                <form #propForm="ngForm" (ngSubmit)="saveProperty(propForm)">
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="form-label small fw-bold">Title</label>
                      <input type="text" class="form-control" name="title" [(ngModel)]="currentProp.title" required placeholder="Luxury Eco-Apartment">
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-bold">Type</label>
                      <select class="form-select" name="type" [(ngModel)]="currentProp.type" required>
                        <option value="Apartment">Apartment</option>
                        <option value="House">House</option>
                        <option value="Villa">Villa</option>
                        <option value="Condo">Condo</option>
                      </select>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label small fw-bold">Price (₹)</label>
                      <input type="number" class="form-control" name="price" [(ngModel)]="currentProp.price" required placeholder="250000">
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-bold">Area Size (sq ft)</label>
                      <input type="number" class="form-control" name="areaSize" [(ngModel)]="currentProp.areaSize" required placeholder="1200">
                    </div>

                    <div class="col-md-4">
                      <label class="form-label small fw-bold">Bedrooms</label>
                      <input type="number" class="form-control" name="bedrooms" [(ngModel)]="currentProp.bedrooms" placeholder="2">
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-bold">Bathrooms</label>
                      <input type="number" class="form-control" name="bathrooms" [(ngModel)]="currentProp.bathrooms" placeholder="2">
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-bold">Status/Availability</label>
                      <select class="form-select" name="availability" [(ngModel)]="currentProp.availability">
                        <option value="available">Available</option>
                        <option value="sold">Sold</option>
                        <option value="rented">Rented</option>
                      </select>
                    </div>

                    <div class="col-12">
                      <label class="form-label small fw-bold">Address</label>
                      <input type="text" class="form-control" name="address" [(ngModel)]="currentProp.address" required placeholder="123 Green Valley Road">
                    </div>

                    <div class="col-md-6">
                      <label class="form-label small fw-bold">City</label>
                      <input type="text" class="form-control" name="city" [(ngModel)]="currentProp.city" required placeholder="Kochi">
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-bold">State</label>
                      <input type="text" class="form-control" name="state" [(ngModel)]="currentProp.state" required placeholder="Kerala">
                    </div>

                    <div class="col-md-6">
                      <label class="form-label small fw-bold">Latitude (For Maps Placement)</label>
                      <input type="number" step="any" class="form-control" name="latitude" [(ngModel)]="currentProp.latitude" placeholder="9.9312">
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-bold">Longitude (For Maps Placement)</label>
                      <input type="number" step="any" class="form-control" name="longitude" [(ngModel)]="currentProp.longitude" placeholder="76.2673">
                    </div>

                    <div class="col-12">
                      <label class="form-label small fw-bold">Description</label>
                      <textarea class="form-control" name="description" [(ngModel)]="currentProp.description" required rows="3" placeholder="Describe the property structures, energy configurations, and nearby amenities..."></textarea>
                    </div>

                    <!-- Amenities checkboxes -->
                    <div class="col-12">
                      <label class="form-label small fw-bold d-block">Eco-Friendly & Smart Amenities</label>
                      <div class="d-flex flex-wrap gap-3">
                        @for (amen of availableAmenities; track amen) {
                          <div class="form-check">
                            <input class="form-check-input" type="checkbox" [id]="'modal-amenity-' + amen" [checked]="hasAmenity(amen)" (change)="toggleAmenity(amen)">
                            <label class="form-check-label small" [for]="'modal-amenity-' + amen">{{ amen }}</label>
                          </div>
                        }
                      </div>
                    </div>

                    <!-- Multiple File Upload -->
                    <div class="col-12">
                      <label class="form-label small fw-bold">Property Images (Select multiple files)</label>
                      <input type="file" class="form-control" (change)="onFileChange($event)" multiple accept="image/*">
                    </div>
                  </div>

                  <div class="d-flex justify-content-end gap-2 mt-4">
                    <button type="button" class="btn btn-outline-secondary" (click)="closeModal()">Cancel</button>
                    <button type="submit" [disabled]="propForm.invalid" class="btn btn-primary">Save Property</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      }

    </div>
  `
})
export class SellerDashboardComponent implements OnInit {
  authService = inject(AuthService);
  propertyService = inject(PropertyService);
  inquiryService = inject(InquiryService);
  toastService = inject(ToastService);
  http = inject(HttpClient);
  route = inject(ActivatedRoute);
  router = inject(Router);

  myListings = signal<Property[]>([]);
  inquiries = signal<Inquiry[]>([]);
  loadingListings = signal<boolean>(true);

  activeTab = 'listings';
  showModal = signal<boolean>(false);
  isEditMode = signal<boolean>(false);

  stats = {
    totalListings: 0,
    activeListings: 0,
    inquiriesCount: 0,
    propertyViews: 0
  };

  currentProp: any = {
    title: '',
    type: 'Apartment',
    description: '',
    price: null,
    address: '',
    city: '',
    state: '',
    bedrooms: null,
    bathrooms: null,
    areaSize: null,
    latitude: null,
    longitude: null,
    availability: 'available',
    amenities: []
  };

  selectedFiles: File[] = [];
  availableAmenities = ['Gym', 'Pool', 'Solar Panel', 'Green Roof', 'EV Charger', 'Security', 'Playground', 'Garden'];

  ngOnInit() {
    this.loadSellerData();
    this.route.queryParams.subscribe(params => {
      if (params['action'] === 'add') {
        this.openAddModal();
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { action: null },
          queryParamsHandling: 'merge'
        });
      }
    });
  }

  loadSellerData() {
    const user = this.authService.currentUser();
    if (!user) return;

    this.loadingListings.set(true);
    // Get listings
    this.propertyService.getProperties({ sellerId: user.id }).subscribe({
      next: (list) => {
        this.myListings.set(list);
        this.loadingListings.set(false);
        this.calculateStats();
      },
      error: (err) => {
        console.error(err);
        this.loadingListings.set(false);
      }
    });

    // Get inquiries
    this.inquiryService.getSellerInquiries().subscribe({
      next: (list) => {
        this.inquiries.set(list);
        this.calculateStats();
      },
      error: (err) => console.error(err)
    });
  }

  calculateStats() {
    const listings = this.myListings();
    this.stats.totalListings = listings.length;
    this.stats.activeListings = listings.filter(p => p.status === 'approved' && p.availability === 'available').length;
    this.stats.propertyViews = listings.reduce((sum, p) => sum + (p.viewsCount || 0), 0);
    this.stats.inquiriesCount = this.inquiries().length;
  }

  changeAvailability(prop: Property) {
    const formData = new FormData();
    formData.append('availability', prop.availability || 'available');
    
    this.propertyService.updateProperty(prop.id!, formData).subscribe({
      next: () => {
        this.toastService.success(`"${prop.title}" availability set to ${prop.availability}.`);
        this.loadSellerData();
      },
      error: (err) => this.toastService.error(err.error?.message || 'Failed to update availability.')
    });
  }

  openAddModal() {
    this.isEditMode.set(false);
    this.currentProp = {
      title: '',
      type: 'Apartment',
      description: '',
      price: null,
      address: '',
      city: '',
      state: '',
      bedrooms: null,
      bathrooms: null,
      areaSize: null,
      latitude: null,
      longitude: null,
      availability: 'available',
      amenities: []
    };
    this.selectedFiles = [];
    this.showModal.set(true);
  }

  openEditModal(prop: Property) {
    this.isEditMode.set(true);
    let amens: string[] = [];
    if (prop.amenities) {
      try {
        amens = JSON.parse(prop.amenities);
      } catch (e) {
        amens = prop.amenities.split(',');
      }
    }
    
    this.currentProp = {
      id: prop.id,
      title: prop.title,
      type: prop.type,
      description: prop.description,
      price: prop.price,
      address: prop.address,
      city: prop.city,
      state: prop.state,
      bedrooms: prop.bedrooms,
      bathrooms: prop.bathrooms,
      areaSize: prop.areaSize,
      latitude: prop.latitude,
      longitude: prop.longitude,
      availability: prop.availability,
      amenities: amens
    };
    this.selectedFiles = [];
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  hasAmenity(amen: string): boolean {
    return this.currentProp.amenities && this.currentProp.amenities.includes(amen);
  }

  toggleAmenity(amen: string) {
    const list = this.currentProp.amenities || [];
    const index = list.indexOf(amen);
    if (index > -1) {
      list.splice(index, 1);
    } else {
      list.push(amen);
    }
    this.currentProp.amenities = list;
  }

  onFileChange(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.selectedFiles = Array.from(event.target.files);
    }
  }

  saveProperty(form: any) {
    const formData = new FormData();
    Object.keys(this.currentProp).forEach(key => {
      if (key === 'amenities') {
        // Send array as JSON string
        formData.append(key, JSON.stringify(this.currentProp.amenities));
      } else if (this.currentProp[key] !== null && this.currentProp[key] !== undefined) {
        formData.append(key, this.currentProp[key]);
      }
    });

    // Append multiple files
    this.selectedFiles.forEach(file => {
      formData.append('images', file);
    });

    if (this.isEditMode()) {
      this.propertyService.updateProperty(this.currentProp.id, formData).subscribe({
        next: () => {
          this.toastService.success('Property updated successfully! Reset to pending approval.');
          this.closeModal();
          this.loadSellerData();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to update property.')
      });
    } else {
      this.propertyService.createProperty(formData).subscribe({
        next: () => {
          this.toastService.success('Property listing created successfully. Awaiting Admin Approval.');
          this.closeModal();
          this.loadSellerData();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to create property.')
      });
    }
  }

  deleteListing(id: number) {
    if (confirm('Are you sure you want to permanently delete this listing?')) {
      this.propertyService.deleteProperty(id).subscribe({
        next: () => {
          this.toastService.success('Listing deleted successfully.');
          this.loadSellerData();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to delete listing.')
      });
    }
  }
}
