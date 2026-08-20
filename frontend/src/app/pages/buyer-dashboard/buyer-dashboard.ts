import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { PropertyService, Property } from '../../services/property.service';
import { NotificationService, AppNotification } from '../../services/notification.service';
import { ToastService } from '../../services/toast.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-buyer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buyer-dashboard.html',
  styleUrl: './buyer-dashboard.css'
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
