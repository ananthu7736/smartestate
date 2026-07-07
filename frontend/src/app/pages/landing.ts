import { Component, OnInit, AfterViewInit, signal, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PropertyService, Property } from '../services/property.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <!-- Hero Section -->
    <section class="hero-section text-white d-flex align-items-center position-relative overflow-hidden mb-5">
      <!-- Hero Background Carousel -->
      <div id="heroCarousel" class="carousel slide carousel-fade position-absolute w-100 h-100 top-0 start-0" data-bs-ride="carousel" data-bs-interval="5000" style="z-index: -2;">
        <div class="carousel-inner h-100">
          <div class="carousel-item active h-100">
            <div class="w-100 h-100" style="background: url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1920&q=80') no-repeat center center/cover;"></div>
          </div>
          <div class="carousel-item h-100">
            <div class="w-100 h-100" style="background: url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80') no-repeat center center/cover;"></div>
          </div>
          <div class="carousel-item h-100">
            <div class="w-100 h-100" style="background: url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1920&q=80') no-repeat center center/cover;"></div>
          </div>
        </div>
      </div>
      <!-- Hero Overlay -->
      <div class="position-absolute w-100 h-100 top-0 start-0" style="background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.7)); z-index: -1;"></div>
      <div class="container py-5 text-center position-relative" style="z-index: 1;">
        <span class="badge bg-success bg-opacity-20 text-success border border-success border-opacity-30 mb-3 px-3 py-2 rounded-pill animate-fade-in" style="font-size: 0.9rem;">
          <i class="bi bi-patch-check-fill me-1"></i> SDG Goal 11: Sustainable Housing
        </span>
        <h1 class="display-3 fw-extrabold mb-3 animate-fade-in text-white" style="line-height: 1.15;">
          Find Your <span class="text-primary" style="color: #60a5fa !important;">Dream Property</span> Today
        </h1>
        <p class="lead mb-4 text-white-50 max-w-2xl mx-auto" style="font-size: 1.15rem;">
          Smart, sustainable real estate listings tailored for eco-friendly urban communities and modern resilient environments.
        </p>
        
        <!-- Quick CTA Buttons -->
        <div class="d-flex justify-content-center gap-3 mb-5">
          <button class="btn btn-primary-custom px-4 py-2" routerLink="/properties" [queryParams]="{mode: 'buy'}">Buy Property</button>
          <button class="btn btn-secondary-custom px-4 py-2" routerLink="/login" [queryParams]="{role: 'seller'}">Sell Property</button>
        </div>

        <!-- Search Bar in Center -->
        <div class="search-panel glass-card p-3 mx-auto shadow-lg" style="max-width: 900px; border-radius: 20px;">
          <div class="row g-2">
            <div class="col-md-3">
              <div class="form-floating">
                <input type="text" class="form-control border-0" id="searchLoc" [(ngModel)]="searchCity" placeholder="City" style="border-radius: 12px; background: rgba(var(--bg-color), 0.5);">
                <label for="searchLoc" class="text-dark"><i class="bi bi-geo-alt-fill text-primary me-1"></i>City</label>
              </div>
            </div>
            <div class="col-md-3">
              <div class="form-floating">
                <select class="form-select border-0" id="searchType" [(ngModel)]="searchType" style="border-radius: 12px;">
                  <option value="">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Villa">Villa</option>
                  <option value="Condo">Condo</option>
                </select>
                <label for="searchType" class="text-dark"><i class="bi bi-house-door-fill text-success me-1"></i>Type</label>
              </div>
            </div>
            <div class="col-md-3">
              <div class="form-floating">
                <select class="form-select border-0" id="searchPrice" [(ngModel)]="searchPriceRange" style="border-radius: 12px;">
                  <option value="">Any Price</option>
                  <option value="0-100000">Under ₹1 Lakh</option>
                  <option value="100000-300000">₹1L - ₹3 Lakh</option>
                  <option value="300000-700000">₹3L - ₹7 Lakh</option>
                  <option value="700000-999999999">₹7 Lakh+</option>
                </select>
                <label for="searchPrice" class="text-dark"><i class="bi bi-currency-rupee text-warning me-1"></i>Price</label>
              </div>
            </div>
            <div class="col-md-3">
              <button class="btn btn-primary w-100 h-100 d-flex align-items-center justify-content-center gap-2" (click)="onSearch()" style="border-radius: 12px; min-height: 58px; font-weight: 600; font-size: 1.05rem;">
                <i class="bi bi-search"></i> Search Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Property Showcase Section -->
    <section class="py-5">
      <div class="container">
        <div class="d-flex justify-content-between align-items-end mb-4">
          <div>
            <span class="text-primary fw-bold text-uppercase tracking-wider" style="font-size: 0.8rem;">Featured Properties</span>
            <h2 class="fw-bold mb-0">Discover Premium Listings</h2>
          </div>
          <a class="btn btn-outline-primary px-4 rounded-pill" routerLink="/properties">View All Listings <i class="bi bi-arrow-right"></i></a>
        </div>
        
        <div class="row g-4">
          @if (featuredProperties().length === 0) {
            <div class="col-12 text-center py-5">
              <div class="spinner-border text-primary" role="status"></div>
            </div>
          }
          @for (prop of featuredProperties(); track prop.id) {
            <div class="col-lg-4 col-md-6">
              <div class="card h-100 border-0 shadow-sm glass-card overflow-hidden" style="border-radius: var(--border-radius-md);">
                <div class="position-relative overflow-hidden" style="height: 240px;">
                  <img [src]="prop.images && prop.images.length > 0 ? 'http://localhost:5000' + prop.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'" class="card-img-top h-100 w-100 object-fit-cover" alt="{{prop.title}}">
                  <span class="badge bg-success position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill">{{ prop.type }}</span>
                  <span class="badge bg-dark position-absolute bottom-0 end-0 m-3 px-3 py-2 rounded-pill">₹{{ prop.price | number }}</span>
                </div>
                <div class="card-body p-4">
                  <h5 class="card-title fw-bold mb-1 text-truncate">{{ prop.title }}</h5>
                  <p class="text-muted mb-3 d-flex align-items-center gap-1" style="font-size: 0.85rem;">
                    <i class="bi bi-geo-alt text-danger"></i> {{ prop.address }}, {{ prop.city }}
                  </p>
                  <div class="d-flex justify-content-between border-top pt-3 border-opacity-10 text-muted" style="font-size: 0.9rem;">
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
      </div>
    </section>

    <!-- Why Choose Us Section (SDG 11 Inspired) -->
    <section class="py-5 bg-light" style="background: rgba(37, 99, 235, 0.02) !important;">
      <div class="container text-center">
        <span class="text-primary fw-bold text-uppercase tracking-wider" style="font-size: 0.8rem;">Sustainable Living</span>
        <h2 class="fw-bold mb-5">Why Choose SmartEstate</h2>
        
        <div class="row g-4">
          <div class="col-md-3">
            <div class="glass-card p-4 h-100 shadow-sm animate-float">
              <div class="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-inline-flex mb-3">
                <i class="bi bi-patch-check fs-2"></i>
              </div>
              <h5 class="fw-bold">Verified Listings</h5>
              <p class="text-muted" style="font-size: 0.9rem;">Every property is verified by our system moderators ensuring listing accuracy.</p>
            </div>
          </div>
          <div class="col-md-3">
            <div class="glass-card p-4 h-100 shadow-sm animate-float" style="animation-delay: 0.5s;">
              <div class="bg-success bg-opacity-10 text-success p-3 rounded-circle d-inline-flex mb-3">
                <i class="bi bi-shield-check fs-2"></i>
              </div>
              <h5 class="fw-bold">Secure Transactions</h5>
              <p class="text-muted" style="font-size: 0.9rem;">Fully secure dashboard controls and end-to-end user communication portal.</p>
            </div>
          </div>
          <div class="col-md-3">
            <div class="glass-card p-4 h-100 shadow-sm animate-float" style="animation-delay: 1s;">
              <div class="bg-warning bg-opacity-10 text-warning p-3 rounded-circle d-inline-flex mb-3">
                <i class="bi bi-cpu fs-2"></i>
              </div>
              <h5 class="fw-bold">Smart Recommendations</h5>
              <p class="text-muted" style="font-size: 0.9rem;">AI scoring based on your preferences, budget, and search behavior patterns.</p>
            </div>
          </div>
          <div class="col-md-3">
            <div class="glass-card p-4 h-100 shadow-sm animate-float" style="animation-delay: 1.5s;">
              <div class="bg-info bg-opacity-10 text-info p-3 rounded-circle d-inline-flex mb-3">
                <i class="bi bi-geo-alt-fill fs-2"></i>
              </div>
              <h5 class="fw-bold">Location-Based Search</h5>
              <p class="text-muted" style="font-size: 0.9rem;">Find sustainable neighborhoods with maps, amenities, and transport overlays.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Statistics Section -->
    <section class="py-5 text-white" style="background: linear-gradient(135deg, #0f172a, #1e293b);">
      <div class="container text-center py-4">
        <div class="row g-4">
          <div class="col-md-3 col-6">
            <h1 class="display-4 fw-extrabold text-primary mb-1">1,250+</h1>
            <p class="text-white-50 mb-0">Total Properties</p>
          </div>
          <div class="col-md-3 col-6">
            <h1 class="display-4 fw-extrabold text-success mb-1">5,800+</h1>
            <p class="text-white-50 mb-0">Happy Customers</p>
          </div>
          <div class="col-md-3 col-6">
            <h1 class="display-4 fw-extrabold text-warning mb-1">120+</h1>
            <p class="text-white-50 mb-0">Cities Covered</p>
          </div>
          <div class="col-md-3 col-6">
            <h1 class="display-4 fw-extrabold text-info mb-1">450+</h1>
            <p class="text-white-50 mb-0">Verified Sellers</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials Carousel Section -->
    <section class="py-5">
      <div class="container text-center">
        <span class="text-primary fw-bold text-uppercase tracking-wider" style="font-size: 0.8rem;">Feedback</span>
        <h2 class="fw-bold mb-5">What Our Users Say</h2>
        
        <div id="testimonialCarousel" class="carousel slide" data-bs-ride="carousel" data-bs-interval="3000">
          <div class="carousel-inner glass-card p-5 shadow-sm mx-auto" style="max-width: 800px; border-radius: var(--border-radius-md);">
            <div class="carousel-item active">
              <p class="lead mb-4 italic text-muted">"Finding an energy-efficient home in a resilient community was highly efficient. The Smart Recommendations lead me right to the perfect villa within 3 days!"</p>
              <div class="d-flex align-items-center justify-content-center gap-3">
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80" class="rounded-circle" style="width: 50px; height: 50px;" alt="User">
                <div class="text-start">
                  <h6 class="fw-bold mb-0">Priya Sharma</h6>
                  <span class="text-muted" style="font-size: 0.8rem;">Sustainable Home Buyer</span>
                </div>
              </div>
            </div>
            <div class="carousel-item">
              <p class="lead mb-4 italic text-muted">"As a listing agent of green complexes, the seller analytics and inquiries tracking allow me to demonstrate real interest and optimize my sales velocity."</p>
              <div class="d-flex align-items-center justify-content-center gap-3">
                <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80" class="rounded-circle" style="width: 50px; height: 50px;" alt="User">
                <div class="text-start">
                  <h6 class="fw-bold mb-0">Rajesh Kumar</h6>
                  <span class="text-muted" style="font-size: 0.8rem;">Eco-Property Developer</span>
                </div>
              </div>
            </div>
          </div>
          <button class="carousel-control-prev" type="button" data-bs-target="#testimonialCarousel" data-bs-slide="prev">
            <span class="carousel-control-prev-icon bg-dark rounded-circle p-2" aria-hidden="true" style="width: 30px; height: 30px;"></span>
            <span class="visually-hidden">Previous</span>
          </button>
          <button class="carousel-control-next" type="button" data-bs-target="#testimonialCarousel" data-bs-slide="next">
            <span class="carousel-control-next-icon bg-dark rounded-circle p-2" aria-hidden="true" style="width: 30px; height: 30px;"></span>
            <span class="visually-hidden">Next</span>
          </button>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero-section {
      min-height: 85vh;
      border-bottom-left-radius: 40px;
      border-bottom-right-radius: 40px;
    }
    .search-panel {
      background: rgba(255, 255, 255, 0.15) !important;
      border-color: rgba(255, 255, 255, 0.25) !important;
    }
  `]
})
export class LandingComponent implements OnInit, AfterViewInit {
  propertyService = inject(PropertyService);
  router = inject(Router);

  featuredProperties = signal<Property[]>([]);

  // Search Fields
  searchCity = '';
  searchType = '';
  searchPriceRange = '';

  ngOnInit() {
    this.propertyService.getProperties({ limit: 3 }).subscribe({
      next: (list) => {
        // Take the top 3 as featured properties
        this.featuredProperties.set(list.slice(0, 3));
      },
      error: (err) => console.error('Failed to load featured properties:', err)
    });
  }

  ngAfterViewInit() {
    // Initialize Testimonials Carousel
    const testimonialEl = document.getElementById('testimonialCarousel');
    if (testimonialEl && (window as any).bootstrap) {
      new (window as any).bootstrap.Carousel(testimonialEl, {
        interval: 3000,
        ride: 'carousel'
      });
    }

    // Initialize Hero Background Carousel
    const heroEl = document.getElementById('heroCarousel');
    if (heroEl && (window as any).bootstrap) {
      new (window as any).bootstrap.Carousel(heroEl, {
        interval: 5000,
        ride: 'carousel'
      });
    }
  }

  onSearch() {
    const filters: any = {};
    if (this.searchCity) filters.city = this.searchCity;
    if (this.searchType) filters.type = this.searchType;
    if (this.searchPriceRange) {
      const [min, max] = this.searchPriceRange.split('-');
      filters.minPrice = min;
      filters.maxPrice = max;
    }

    this.router.navigate(['/properties'], { queryParams: filters });
  }
}
