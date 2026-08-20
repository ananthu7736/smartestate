import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { PropertyService, Property } from '../../services/property.service';
import { InquiryService, Inquiry } from '../../services/inquiry.service';
import { ToastService } from '../../services/toast.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './seller-dashboard.html',
  styleUrl: './seller-dashboard.css'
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
