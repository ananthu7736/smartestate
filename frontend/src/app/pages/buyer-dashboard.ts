import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { PropertyService, Property } from '../services/property.service';
import { NotificationService, AppNotification } from '../services/notification.service';
import { ToastService } from '../services/toast.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-buyer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-4">
      <div class="row mb-4">
        <div class="col-12">
          <h2 class="fw-bold mb-0">Buyer Control Center</h2>
          <p class="text-muted">Manage your profile, preferences, wishlist, and view AI recommendations.</p>
        </div>
      </div>

      <!-- Dashboard Layout -->
      <div class="row g-4">
        
        <!-- Left Panel: Profile & Preferences -->
        <div class="col-lg-4">
          <div class="glass-card p-4 shadow-sm mb-4">
            <h5 class="fw-bold mb-3"><i class="bi bi-person-gear text-primary me-2"></i>Profile Settings</h5>
            
            <form (ngSubmit)="saveProfile()">
              <div class="mb-3">
                <label class="form-label small fw-bold">Full Name</label>
                <input type="text" class="form-control" name="name" [(ngModel)]="profile.name" required>
              </div>
              <div class="mb-3">
                <label class="form-label small fw-bold">Phone Number</label>
                <input type="text" class="form-control" name="phone" [(ngModel)]="profile.phone">
              </div>

              <h6 class="fw-bold mt-4 mb-2 text-primary border-bottom pb-1" style="font-size: 0.85rem;">Target Preferences (AI Engine)</h6>
              
              <div class="mb-3">
                <label class="form-label small fw-bold">Preferred Type</label>
                <select class="form-select" name="prefType" [(ngModel)]="preferencesList">
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Villa">Villa</option>
                  <option value="Condo">Condo</option>
                </select>
              </div>

              <div class="mb-3">
                <label class="form-label small fw-bold">Location Interests (City)</label>
                <input type="text" class="form-control" name="interests" [(ngModel)]="locationInterest" placeholder="e.g. Kochi">
              </div>

              <div class="row g-2 mb-4">
                <div class="col-6">
                  <label class="form-label small fw-bold">Min Budget</label>
                  <input type="number" class="form-control" name="budgetMin" [(ngModel)]="profile.budgetMin">
                </div>
                <div class="col-6">
                  <label class="form-label small fw-bold">Max Budget</label>
                  <input type="number" class="form-control" name="budgetMax" [(ngModel)]="profile.budgetMax">
                </div>
              </div>

              <button type="submit" class="btn btn-primary w-100 fw-semibold">Save Preferences</button>
            </form>
          </div>

          <!-- Notification Logs -->
          <div class="glass-card p-4 shadow-sm">
            <h5 class="fw-bold mb-3"><i class="bi bi-bell text-warning me-2"></i>Recent System Alerts</h5>
            <div class="d-flex flex-column gap-2" style="max-height: 250px; overflow-y: auto;">
              @for (notif of notificationService.notifications(); track notif.id) {
                <div class="p-2.5 rounded border-bottom-0" [ngClass]="notif.isRead ? 'bg-light text-muted' : 'bg-primary bg-opacity-10 fw-semibold'">
                  <div class="d-flex justify-content-between align-items-start gap-2">
                    <span style="font-size: 0.8rem;">{{ notif.message }}</span>
                    @if (!notif.isRead) {
                      <button class="btn btn-sm btn-link p-0 text-decoration-none" (click)="markAsRead(notif.id)">Read</button>
                    }
                  </div>
                  <span class="text-muted mt-1 d-block" style="font-size: 0.7rem;">{{ notif.createdAt | date:'shortTime' }}</span>
                </div>
              } @empty {
                <p class="text-muted text-center my-3" style="font-size: 0.85rem;">No alerts registered yet.</p>
              }
            </div>
          </div>
        </div>

        <!-- Right Panel: Wishlist & AI Recommendations -->
        <div class="col-lg-8">
          
          <!-- AI Recommendations (Resilient Cities) -->
          <div class="glass-card p-4 shadow-sm mb-4">
            <span class="badge bg-warning bg-opacity-20 text-warning border border-warning border-opacity-30 mb-2 px-3 py-1.5 rounded-pill" style="font-size: 0.8rem;">
              <i class="bi bi-cpu-fill"></i> Smart recommendations based on target preferences
            </span>
            <h4 class="fw-bold mb-3">AI Matching Listings</h4>
            
            <div class="row g-3">
              @if (recommendations().length === 0) {
                <div class="col-12 py-4 text-center text-muted">
                  Configure your Budget and preferred locations on the left to activate smart recommendations.
                </div>
              }
              @for (prop of recommendations(); track prop.id) {
                <div class="col-md-6 animate-fade-in">
                  <div class="card h-100 border-0 shadow-sm glass-card overflow-hidden" style="border-radius: var(--border-radius-md);">
                    <div class="position-relative overflow-hidden" style="height: 140px;">
                      <img [src]="prop.images && prop.images.length > 0 ? 'http://localhost:5000' + prop.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'" class="card-img-top h-100 w-100 object-fit-cover" alt="Property">
                      <span class="badge bg-warning text-dark position-absolute top-0 end-0 m-2"><i class="bi bi-fire"></i> {{ prop.matchScore }}% Match</span>
                      <span class="badge bg-dark position-absolute bottom-0 start-0 m-2">₹{{ prop.price | number }}</span>
                    </div>
                    <div class="card-body p-3">
                      <h6 class="card-title fw-bold mb-1 text-truncate">{{ prop.title }}</h6>
                      <p class="text-muted small mb-0"><i class="bi bi-geo-alt"></i> {{ prop.city }}, {{ prop.state }}</p>
                    </div>
                    <div class="card-footer bg-transparent border-top-0 px-3 pb-3">
                      <a class="btn btn-sm btn-primary w-100 rounded-pill" [routerLink]="['/properties', prop.id]">Details</a>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Saved Properties (Wishlist) -->
          <div class="glass-card p-4 shadow-sm">
            <h4 class="fw-bold mb-3"><i class="bi bi-heart-fill text-danger me-2"></i>My Wishlist</h4>
            
            <div class="row g-3">
              @if (wishlist().length === 0) {
                <div class="col-12 py-4 text-center text-muted">
                  No properties saved to your wishlist yet.
                </div>
              }
              @for (prop of wishlist(); track prop.id) {
                <div class="col-md-6">
                  <div class="card h-100 border-0 shadow-sm glass-card overflow-hidden" style="border-radius: var(--border-radius-md);">
                    <div class="position-relative overflow-hidden" style="height: 140px;">
                      <img [src]="prop.images && prop.images.length > 0 ? 'http://localhost:5000' + prop.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'" class="card-img-top h-100 w-100 object-fit-cover" alt="Wishlist Item">
                      <button class="btn btn-light rounded-circle shadow-sm p-1.5 position-absolute top-0 end-0 m-2" (click)="removeFromWishlist(prop.id!)" title="Remove">
                        <i class="bi bi-heart-fill text-danger"></i>
                      </button>
                      <span class="badge bg-dark position-absolute bottom-0 start-0 m-2">₹{{ prop.price | number }}</span>
                    </div>
                    <div class="card-body p-3">
                      <h6 class="card-title fw-bold mb-1 text-truncate">{{ prop.title }}</h6>
                      <p class="text-muted small mb-0"><i class="bi bi-geo-alt"></i> {{ prop.city }}, {{ prop.state }}</p>
                    </div>
                    <div class="card-footer bg-transparent border-top-0 px-3 pb-3">
                      <a class="btn btn-sm btn-outline-primary w-100 rounded-pill" [routerLink]="['/properties', prop.id]">Details</a>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>

        </div>
      </div>
    </div>
  `
})
export class BuyerDashboardComponent implements OnInit {
  authService = inject(AuthService);
  propertyService = inject(PropertyService);
  notificationService = inject(NotificationService);
  toastService = inject(ToastService);
  http = inject(HttpClient);

  wishlist = signal<Property[]>([]);
  recommendations = signal<Property[]>([]);

  // Form profile fields
  profile = {
    name: '',
    phone: '',
    budgetMin: 0,
    budgetMax: 10000000,
  };
  preferencesList = 'Apartment';
  locationInterest = 'Kochi';

  ngOnInit() {
    this.loadProfileData();
    this.loadWishlist();
  }

  loadProfileData() {
    this.authService.getProfile().subscribe({
      next: (data) => {
        const u = data.profile;
        if (u) {
          this.profile.name = u.name || '';
          this.profile.phone = u.phone || '';
          this.profile.budgetMin = Number(u.budgetMin) || 0;
          this.profile.budgetMax = Number(u.budgetMax) || 10000000;
          
          if (u.preferences) {
            try {
              const parsed = JSON.parse(u.preferences);
              if (Array.isArray(parsed) && parsed.length > 0) this.preferencesList = parsed[0];
            } catch (e) {}
          }
          if (u.locationInterests) {
            try {
              const parsed = JSON.parse(u.locationInterests);
              if (Array.isArray(parsed) && parsed.length > 0) this.locationInterest = parsed[0];
            } catch (e) {}
          }
        }
        // Load recommendations AFTER profile values are loaded
        this.loadRecommendations();
      }
    });
  }

  loadWishlist() {
    this.http.get<Property[]>('http://localhost:5000/api/user-actions/wishlist').subscribe({
      next: (list) => this.wishlist.set(list),
      error: (err) => console.error(err)
    });
  }

  loadRecommendations() {
    this.propertyService.getRecommendations().subscribe({
      next: (list) => this.recommendations.set(list),
      error: (err) => console.error(err)
    });
  }

  saveProfile() {
    const payload = {
      name: this.profile.name,
      phone: this.profile.phone,
      budgetMin: this.profile.budgetMin,
      budgetMax: this.profile.budgetMax,
      preferences: [this.preferencesList],
      locationInterests: [this.locationInterest]
    };

    this.authService.updateProfile(payload).subscribe({
      next: () => {
        this.toastService.success('Profile preferences updated. Re-generating recommendations...');
        // Reload settings & recommendations
        this.loadProfileData();
      },
      error: (err) => this.toastService.error(err.error?.message || 'Failed to update preferences.')
    });
  }

  removeFromWishlist(id: number) {
    this.http.delete(`http://localhost:5000/api/user-actions/wishlist/${id}`).subscribe({
      next: () => {
        this.wishlist.update(current => current.filter(p => p.id !== id));
        this.toastService.success('Removed from wishlist.');
      }
    });
  }

  markAsRead(id: number) {
    this.notificationService.markAsRead(id).subscribe();
  }
}
