import { Component, OnInit, signal, inject, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PropertyService, Property } from '../../services/property.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './property-list.html',
  styleUrl: './property-list.css'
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
