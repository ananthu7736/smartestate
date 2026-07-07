import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PropertyService, Property } from '../services/property.service';
import { InquiryService } from '../services/inquiry.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-property-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-4">
      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status"></div>
          <p class="text-muted mt-2">Loading property details...</p>
        </div>
      } @else if (!property()) {
        <div class="glass-card text-center py-5">
          <i class="bi bi-exclamation-octagon fs-1 text-danger d-block mb-2"></i>
          <h5 class="fw-bold">Property Not Found</h5>
          <p class="text-muted">The listing may have been removed or deactivated.</p>
          <a class="btn btn-primary rounded-pill px-4 mt-3" routerLink="/properties">Back to Listings</a>
        </div>
      } @else {
        <!-- Back Link -->
        <nav aria-label="breadcrumb" class="mb-4">
          <ol class="breadcrumb">
            <li class="breadcrumb-item"><a routerLink="/properties" class="text-decoration-none">Listings</a></li>
            <li class="breadcrumb-item active" aria-current="page">{{ property()?.title }}</li>
          </ol>
        </nav>

        <div class="row g-4">
          <!-- Main Content -->
          <div class="col-lg-8">
            <!-- Image Carousel -->
            <div id="propertyImagesCarousel" class="carousel slide shadow-sm mb-4 overflow-hidden" data-bs-ride="carousel" style="border-radius: var(--border-radius-md); height: 420px;">
              <div class="carousel-inner h-100">
                @if (!property()?.images || property()?.images?.length === 0) {
                  <div class="carousel-item active h-100">
                    <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80" class="d-block w-100 h-100 object-fit-cover" alt="Default">
                  </div>
                } @else {
                  @for (img of property()?.images; track img.id; let i = $index) {
                    <div class="carousel-item h-100" [class.active]="i === 0">
                      <img [src]="'http://localhost:5000' + img.imageUrl" class="d-block w-100 h-100 object-fit-cover" alt="Property Image">
                    </div>
                  }
                }
              </div>
              @if (property()?.images && property()?.images!.length > 1) {
                <button class="carousel-control-prev" type="button" data-bs-target="#propertyImagesCarousel" data-bs-slide="prev">
                  <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                  <span class="visually-hidden">Previous</span>
                </button>
                <button class="carousel-control-next" type="button" data-bs-target="#propertyImagesCarousel" data-bs-slide="next">
                  <span class="carousel-control-next-icon" aria-hidden="true"></span>
                  <span class="visually-hidden">Next</span>
                </button>
              }
            </div>

            <!-- Title & Pricing -->
            <div class="glass-card p-4 mb-4">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                  <span class="badge bg-success bg-opacity-10 text-success p-2 px-3 rounded-pill mb-2">{{ property()?.type }}</span>
                  <h2 class="fw-extrabold mb-1">{{ property()?.title }}</h2>
                  <p class="text-muted d-flex align-items-center gap-1 mb-0"><i class="bi bi-geo-alt-fill text-danger"></i> {{ property()?.address }}, {{ property()?.city }}, {{ property()?.state }}</p>
                </div>
                <div class="text-md-end mt-2 mt-md-0">
                  <h3 class="fw-extrabold text-primary mb-0">₹{{ property()?.price | number }}</h3>
                  <span class="badge bg-primary bg-opacity-10 text-primary p-2 mt-1">{{ property()?.availability }}</span>
                </div>
              </div>

              <!-- Core specs grid -->
              <div class="row g-2 text-center border-top border-bottom py-3 my-4">
                <div class="col-4 border-end">
                  <h5 class="fw-bold mb-0 text-primary">{{ property()?.bedrooms }}</h5>
                  <span class="text-muted small">Bedrooms</span>
                </div>
                <div class="col-4 border-end">
                  <h5 class="fw-bold mb-0 text-info">{{ property()?.bathrooms }}</h5>
                  <span class="text-muted small">Bathrooms</span>
                </div>
                <div class="col-4">
                  <h5 class="fw-bold mb-0 text-success">{{ property()?.areaSize }}</h5>
                  <span class="text-muted small">Sq Ft Area</span>
                </div>
              </div>

              <!-- Description -->
              <h5 class="fw-bold mb-3">Description</h5>
              <p class="text-muted" style="line-height: 1.6;">{{ property()?.description }}</p>
            </div>

            <!-- Amenities -->
            <div class="glass-card p-4 mb-4">
              <h5 class="fw-bold mb-3">Eco-Friendly & Smart Amenities</h5>
              <div class="d-flex gap-2 flex-wrap">
                @for (amenity of getAmenitiesList(); track amenity) {
                  <span class="badge bg-primary bg-opacity-10 text-primary p-2 px-3 fs-6 rounded-pill">
                    <i class="bi bi-check-circle-fill me-1"></i> {{ amenity }}
                  </span>
                } @empty {
                  <span class="text-muted">Standard resilient structures.</span>
                }
              </div>
            </div>

            <!-- Google Maps / Coordinates Card -->
            <div class="glass-card p-4 mb-4">
              <h5 class="fw-bold mb-3"><i class="bi bi-map-fill text-danger me-1"></i>Geographical Location</h5>
              <p class="text-muted small mb-3">Resilient urban planning context. Coordinates: Latitude {{ property()?.latitude || 'N/A' }}, Longitude {{ property()?.longitude || 'N/A' }}.</p>
              
              <!-- OpenStreetMap iframe for interactive maps with no keys -->
              <div class="map-container overflow-hidden bg-light border border-opacity-10 shadow-sm" style="border-radius: var(--border-radius-md); height: 300px;">
                <iframe width="100%" height="100%" frameborder="0" scrolling="no" marginheight="0" marginwidth="0" 
                        [src]="getMapUrl()" style="border: 0;">
                </iframe>
              </div>
            </div>
          </div>

          <!-- Right Sidebar (Inquiry Panel & Seller Info) -->
          <div class="col-lg-4">
            <!-- Seller Details -->
            <div class="glass-card p-4 shadow-sm mb-4">
              <h5 class="fw-bold mb-3">Contact Seller</h5>
              <div class="d-flex align-items-center gap-3 border-bottom pb-3 mb-3">
                <div class="bg-secondary bg-opacity-10 p-3 rounded-circle text-primary d-flex align-items-center justify-content-center" style="width: 55px; height: 55px;">
                  <i class="bi bi-person-fill-check fs-3"></i>
                </div>
                <div>
                  <h6 class="fw-bold mb-0">{{ property()?.Seller?.name }}</h6>
                  <span class="small text-muted d-block">{{ property()?.Seller?.companyName || 'Private Agent' }}</span>
                  <span class="badge bg-warning text-dark mt-1" style="font-size: 0.75rem;"><i class="bi bi-star-fill"></i> {{ property()?.Seller?.rating }} rating</span>
                </div>
              </div>

              <!-- Contact Form -->
              <form #inqForm="ngForm" (ngSubmit)="submitInquiry(inqForm)">
                <div class="mb-3">
                  <label class="form-label small fw-bold">Your Name</label>
                  <input type="text" class="form-control" name="name" [(ngModel)]="inquiryData.name" required #nameRef="ngModel" placeholder="John Doe">
                  @if (nameRef.invalid && nameRef.touched) {
                    <span class="text-danger small">Name is required.</span>
                  }
                </div>

                <div class="mb-3">
                  <label class="form-label small fw-bold">Your Email</label>
                  <input type="email" class="form-control" name="email" [(ngModel)]="inquiryData.email" required email #emailRef="ngModel" placeholder="john@example.com">
                  @if (emailRef.invalid && emailRef.touched) {
                    <span class="text-danger small">Valid email is required.</span>
                  }
                </div>

                <div class="mb-3">
                  <label class="form-label small fw-bold">Your Phone (Optional)</label>
                  <input type="text" class="form-control" name="phone" [(ngModel)]="inquiryData.phone" placeholder="+1 (555) 000-0000">
                </div>

                <div class="mb-3">
                  <label class="form-label small fw-bold">Message</label>
                  <textarea class="form-control" name="message" [(ngModel)]="inquiryData.message" required #msgRef="ngModel" rows="4" placeholder="Hello, I am interested in this listing. Please contact me back..."></textarea>
                  @if (msgRef.invalid && msgRef.touched) {
                    <span class="text-danger small">Message is required.</span>
                  }
                </div>

                <button type="submit" [disabled]="inqForm.invalid" class="btn btn-primary w-100 py-2 fw-semibold">
                  Send Inquiry Request
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- Similar Properties Slider -->
        <div class="row mt-5">
          <div class="col-12 mb-3">
            <h4 class="fw-bold">Similar Properties Nearby</h4>
          </div>
          @for (sim of similarProperties(); track sim.id) {
            <div class="col-md-3 col-sm-6 mb-4">
              <div class="card h-100 border-0 shadow-sm glass-card overflow-hidden" style="border-radius: var(--border-radius-md);">
                <div class="position-relative overflow-hidden" style="height: 160px;">
                  <img [src]="sim.images && sim.images.length > 0 ? 'http://localhost:5000' + sim.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'" class="card-img-top h-100 w-100 object-fit-cover" alt="Similar Listing">
                  <span class="badge bg-dark position-absolute bottom-0 end-0 m-2 px-2 py-1 rounded-pill" style="font-size: 0.8rem;">₹{{ sim.price | number }}</span>
                </div>
                <div class="card-body p-3">
                  <h6 class="card-title fw-bold mb-1 text-truncate">{{ sim.title }}</h6>
                  <p class="text-muted mb-0 small text-truncate"><i class="bi bi-geo-alt"></i> {{ sim.city }}, {{ sim.state }}</p>
                </div>
                <div class="card-footer bg-transparent border-top-0 px-3 pb-3">
                  <a class="btn btn-sm btn-outline-primary w-100 rounded-pill" [routerLink]="['/properties', sim.id]">View details</a>
                </div>
              </div>
            </div>
          } @empty {
            <div class="col-12 py-3 text-muted">
              No similar listings found in this category.
            </div>
          }
        </div>
      }
    </div>
  `
})
export class PropertyDetailsComponent implements OnInit {
  propertyService = inject(PropertyService);
  inquiryService = inject(InquiryService);
  authService = inject(AuthService);
  toastService = inject(ToastService);
  route = inject(ActivatedRoute);
  sanitizer = inject(DomSanitizer);
  
  property = signal<Property | null>(null);
  similarProperties = signal<Property[]>([]);
  loading = signal<boolean>(true);

  inquiryData = {
    name: '',
    email: '',
    phone: '',
    message: ''
  };

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      this.loadDetails(id);
    });

    const user = this.authService.currentUser();
    if (user) {
      this.inquiryData.name = user.name;
      this.inquiryData.email = user.email;
    }
  }

  loadDetails(id: number) {
    this.loading.set(true);
    this.propertyService.getProperty(id).subscribe({
      next: (data) => {
        this.property.set(data);
        this.loading.set(false);
        this.loadSimilar(id);
      },
      error: (err) => {
        console.error(err);
        this.loading.set(false);
      }
    });
  }

  loadSimilar(id: number) {
    this.propertyService.getSimilarProperties(id).subscribe({
      next: (list) => {
        this.similarProperties.set(list);
      }
    });
  }

  getAmenitiesList(): string[] {
    const p = this.property();
    if (p && p.amenities) {
      try {
        return JSON.parse(p.amenities);
      } catch (e) {
        return p.amenities.split(',');
      }
    }
    return [];
  }

  getMapUrl(): SafeResourceUrl {
    const p = this.property();
    const lat = p?.latitude ? Number(p.latitude) : 9.5539; // Saintgits default lat
    const lon = p?.longitude ? Number(p.longitude) : 76.5401; // Saintgits default lon
    const url = `https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.005}%2C${lat-0.005}%2C${lon+0.005}%2C${lat+0.005}&layer=mapnik&marker=${lat}%2C${lon}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  submitInquiry(form: any) {
    const p = this.property();
    if (!p || !p.id) return;

    if (!this.authService.isAuthenticated()) {
      this.toastService.warning('Please log in to submit inquiries to sellers.');
      return;
    }

    const payload = {
      propertyId: p.id,
      message: this.inquiryData.message,
      name: this.inquiryData.name,
      email: this.inquiryData.email,
      phone: this.inquiryData.phone
    };

    this.inquiryService.sendInquiry(payload).subscribe({
      next: () => {
        this.toastService.success('Your inquiry has been sent to the seller.');
        this.inquiryData.message = '';
        form.resetForm({
          name: this.inquiryData.name,
          email: this.inquiryData.email,
          phone: this.inquiryData.phone,
          message: ''
        });
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to submit inquiry.');
      }
    });
  }
}
