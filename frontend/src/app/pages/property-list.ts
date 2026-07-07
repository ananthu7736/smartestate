import { Component, OnInit, signal, inject, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PropertyService, Property } from '../services/property.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-4">
      <div class="row mb-4 align-items-center">
        <div class="col-md-6">
          <h2 class="fw-bold mb-0">Browse Sustainable Properties</h2>
          <p class="text-muted mb-0">Discover resilient residential layouts in smart green neighborhoods.</p>
        </div>
        <div class="col-md-6 text-md-end mt-3 mt-md-0">
          @if (compareIds().length > 0) {
            <a class="btn btn-warning rounded-pill px-4 animate-pulse-soft" [routerLink]="['/compare']">
              <i class="bi bi-arrow-left-right me-1"></i> Compare Listings ({{ compareIds().length }}/3)
            </a>
          }
        </div>
      </div>

      <div class="row g-4">
        <!-- Sidebar Filters -->
        <div class="col-lg-3">
          <div class="glass-card p-4 shadow-sm">
            <h5 class="fw-bold mb-3 d-flex align-items-center gap-2">
              <i class="bi bi-funnel text-primary"></i> Advanced Filters
            </h5>
            
            <form (ngSubmit)="applyFilters()">
              <!-- City -->
              <div class="mb-3">
                <label class="form-label small fw-bold">City</label>
                <input type="text" class="form-control" name="city" [(ngModel)]="filters.city" placeholder="e.g. Kochi">
              </div>

              <!-- Property Type -->
              <div class="mb-3">
                <label class="form-label small fw-bold">Property Type</label>
                <select class="form-select" name="type" [(ngModel)]="filters.type">
                  <option value="">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Villa">Villa</option>
                  <option value="Condo">Condo</option>
                </select>
              </div>

              <!-- Price Range -->
              <div class="mb-3">
                <label class="form-label small fw-bold">Price Range</label>
                <div class="input-group mb-2">
                  <span class="input-group-text">₹</span>
                  <input type="number" class="form-control" name="minPrice" [(ngModel)]="filters.minPrice" placeholder="Min">
                </div>
                <div class="input-group">
                  <span class="input-group-text">₹</span>
                  <input type="number" class="form-control" name="maxPrice" [(ngModel)]="filters.maxPrice" placeholder="Max">
                </div>
              </div>

              <!-- Beds/Baths -->
              <div class="row g-2 mb-3">
                <div class="col-6">
                  <label class="form-label small fw-bold">Beds</label>
                  <input type="number" class="form-control" name="bedrooms" [(ngModel)]="filters.bedrooms" placeholder="Any">
                </div>
                <div class="col-6">
                  <label class="form-label small fw-bold">Baths</label>
                  <input type="number" class="form-control" name="bathrooms" [(ngModel)]="filters.bathrooms" placeholder="Any">
                </div>
              </div>

              <!-- Amenities Checkboxes -->
              <div class="mb-4">
                <label class="form-label small fw-bold">Amenities Included</label>
                @for (amenity of availableAmenities; track amenity) {
                  <div class="form-check">
                    <input class="form-check-input" type="checkbox" [id]="'amenity-' + amenity" (change)="toggleAmenityFilter(amenity)">
                    <label class="form-check-label small" [for]="'amenity-' + amenity">{{ amenity }}</label>
                  </div>
                }
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary w-100">Apply</button>
                <button type="button" class="btn btn-outline-secondary" (click)="resetFilters()">Clear</button>
              </div>
            </form>
          </div>
        </div>

        <!-- Property Grid -->
        <div class="col-lg-9">
          @if (loading()) {
            <div class="text-center py-5">
              <div class="spinner-border text-primary" role="status"></div>
              <p class="text-muted mt-2">Loading properties...</p>
            </div>
          } @else if (properties().length === 0) {
            <div class="glass-card text-center py-5">
              <i class="bi bi-house-slash fs-1 text-muted d-block mb-2"></i>
              <h5 class="fw-bold">No Listings Found</h5>
              <p class="text-muted">Try adjusting your filters or search terms.</p>
            </div>
          } @else {
            <div class="row g-4">
              @for (prop of properties(); track prop.id) {
                <div class="col-md-6">
                  <div class="card h-100 border-0 shadow-sm glass-card overflow-hidden" style="border-radius: var(--border-radius-md);">
                    <div class="position-relative overflow-hidden" style="height: 220px;">
                      <img [src]="prop.images && prop.images.length > 0 ? 'http://localhost:5000' + prop.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'" class="card-img-top h-100 w-100 object-fit-cover" alt="{{prop.title}}">
                      <span class="badge bg-success position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill">{{ prop.type }}</span>
                      
                      <!-- Overlay action buttons -->
                      <div class="position-absolute top-0 end-0 m-3 d-flex flex-column gap-2">
                        <!-- Wishlist Toggle (Only for Buyer) -->
                        @if (authService.isBuyer()) {
                          <button class="btn btn-light rounded-circle shadow-sm p-2 d-flex align-items-center justify-content-center" (click)="toggleWishlist(prop)" style="width: 38px; height: 38px;">
                            <i class="bi" [ngClass]="isWishlisted(prop.id!) ? 'bi-heart-fill text-danger' : 'bi-heart'"></i>
                          </button>
                        }
                        
                        <!-- Compare Checkbox -->
                        <button class="btn rounded-circle shadow-sm p-2 d-flex align-items-center justify-content-center" 
                                [ngClass]="isInCompare(prop.id!) ? 'btn-warning text-white' : 'btn-light'" 
                                (click)="toggleCompare(prop.id!)" 
                                style="width: 38px; height: 38px;" 
                                title="Add to comparison list">
                          <i class="bi bi-arrow-left-right"></i>
                        </button>
                      </div>

                      <span class="badge bg-dark position-absolute bottom-0 end-0 m-3 px-3 py-2 rounded-pill">₹{{ prop.price | number }}</span>
                    </div>
                    <div class="card-body p-4">
                      <h5 class="card-title fw-bold mb-1 text-truncate">{{ prop.title }}</h5>
                      <p class="text-muted mb-3 d-flex align-items-center gap-1" style="font-size: 0.85rem;">
                        <i class="bi bi-geo-alt text-danger"></i> {{ prop.address }}, {{ prop.city }}, {{ prop.state }}
                      </p>
                      
                      <div class="d-flex justify-content-between border-top pt-3 border-opacity-10 text-muted animate-pulse-soft" style="font-size: 0.9rem;">
                        <span class="d-flex align-items-center gap-1"><i class="bi bi-bed text-primary"></i> {{ prop.bedrooms }} Bed</span>
                        <span class="d-flex align-items-center gap-1"><i class="bi bi-droplet text-info"></i> {{ prop.bathrooms }} Bath</span>
                        <span class="d-flex align-items-center gap-1"><i class="bi bi-aspect-ratio text-success"></i> {{ prop.areaSize }} sq ft</span>
                      </div>
                    </div>
                    <div class="card-footer bg-transparent border-top-0 px-4 pb-4">
                      <a class="btn btn-outline-primary w-100 rounded-pill" [routerLink]="['/properties', prop.id]">View Details</a>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class PropertyListComponent implements OnInit {
  propertyService = inject(PropertyService);
  authService = inject(AuthService);
  toastService = inject(ToastService);
  route = inject(ActivatedRoute);
  http = inject(HttpClient);

  properties = signal<Property[]>([]);
  loading = signal<boolean>(true);
  wishlistedIds = signal<number[]>([]);
  compareIds = signal<number[]>([]);

  filters: any = {
    city: '',
    type: '',
    minPrice: null,
    maxPrice: null,
    bedrooms: null,
    bathrooms: null,
    amenities: ''
  };

  selectedAmenities: string[] = [];
  availableAmenities = ['Gym', 'Pool', 'Solar Panel', 'Green Roof', 'EV Charger', 'Security', 'Playground', 'Garden'];

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.filters = { ...this.filters, ...params };
      this.applyFilters();
    });

    this.loadWishlist();
    this.loadCompareList();
  }

  loadWishlist() {
    if (this.authService.isBuyer()) {
      this.http.get<any[]>('http://localhost:5000/api/user-actions/wishlist').subscribe({
        next: (list) => {
          this.wishlistedIds.set(list.map(p => p.id));
        }
      });
    }
  }

  loadCompareList() {
    const list = localStorage.getItem('compare_properties');
    if (list) {
      try {
        this.compareIds.set(JSON.parse(list));
      } catch (e) {}
    }
  }

  applyFilters() {
    this.loading.set(true);
    this.filters.amenities = this.selectedAmenities.join(',');
    
    this.propertyService.getProperties(this.filters).subscribe({
      next: (list) => {
        this.properties.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.loading.set(false);
      }
    });
  }

  resetFilters() {
    this.filters = {
      city: '',
      type: '',
      minPrice: null,
      maxPrice: null,
      bedrooms: null,
      bathrooms: null,
      amenities: ''
    };
    this.selectedAmenities = [];
    // Reset all checkboxes visually
    this.availableAmenities.forEach(a => {
      const checkbox = document.getElementById('amenity-' + a) as HTMLInputElement;
      if (checkbox) checkbox.checked = false;
    });
    this.applyFilters();
  }

  toggleAmenityFilter(amenity: string) {
    const index = this.selectedAmenities.indexOf(amenity);
    if (index > -1) {
      this.selectedAmenities.splice(index, 1);
    } else {
      this.selectedAmenities.push(amenity);
    }
  }

  isWishlisted(propertyId: number): boolean {
    return this.wishlistedIds().includes(propertyId);
  }

  toggleWishlist(property: Property) {
    const pId = property.id!;
    if (this.isWishlisted(pId)) {
      this.http.delete(`http://localhost:5000/api/user-actions/wishlist/${pId}`).subscribe({
        next: () => {
          this.wishlistedIds.update(current => current.filter(id => id !== pId));
          this.toastService.success(`Removed "${property.title}" from wishlist.`);
        }
      });
    } else {
      this.http.post(`http://localhost:5000/api/user-actions/wishlist/${pId}`, {}).subscribe({
        next: () => {
          this.wishlistedIds.update(current => [...current, pId]);
          this.toastService.success(`Added "${property.title}" to wishlist.`);
        }
      });
    }
  }

  isInCompare(propertyId: number): boolean {
    return this.compareIds().includes(propertyId);
  }

  toggleCompare(propertyId: number) {
    let current = [...this.compareIds()];
    if (current.includes(propertyId)) {
      current = current.filter(id => id !== propertyId);
    } else {
      if (current.length >= 3) {
        this.toastService.warning('You can compare a maximum of 3 properties side-by-side.');
        return;
      }
      current.push(propertyId);
    }
    this.compareIds.set(current);
    localStorage.setItem('compare_properties', JSON.stringify(current));
    this.toastService.info('Comparison list updated.');
  }
}
