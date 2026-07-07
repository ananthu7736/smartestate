import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PropertyService, Property } from '../services/property.service';
import { ToastService } from '../services/toast.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-property-compare',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 class="fw-bold mb-0">Compare Selected Properties</h2>
          <p class="text-muted mb-0">Review specs and amenities side-by-side to make the smart sustainable choice.</p>
        </div>
        <button class="btn btn-outline-danger rounded-pill px-3" (click)="clearAll()">
          <i class="bi bi-trash3 me-1"></i> Clear List
        </button>
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status"></div>
        </div>
      } @else if (compareList().length === 0) {
        <div class="glass-card text-center py-5">
          <i class="bi bi-arrow-left-right fs-1 text-muted d-block mb-2"></i>
          <h5 class="fw-bold">No Properties Selected</h5>
          <p class="text-muted">Return to the listings page to choose up to 3 properties for comparison.</p>
          <a class="btn btn-primary rounded-pill px-4 mt-2" routerLink="/properties">View Listings</a>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-bordered glass-card shadow-sm align-middle" style="border-radius: var(--border-radius-md); overflow: hidden;">
            <thead>
              <tr class="bg-primary bg-opacity-10 text-center">
                <th style="width: 20%;" class="fw-bold">Feature Specs</th>
                @for (prop of compareList(); track prop.id) {
                  <th style="width: 25%;" class="position-relative">
                    <button class="btn btn-sm btn-danger position-absolute top-0 end-0 m-2 rounded-circle" (click)="removeProperty(prop.id!)" title="Remove">
                      <i class="bi bi-x"></i>
                    </button>
                    <div style="height: 140px;" class="mb-2 rounded overflow-hidden">
                      <img [src]="prop.images && prop.images.length > 0 ? 'http://localhost:5000' + prop.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80'" class="w-100 h-100 object-fit-cover" alt="Image">
                    </div>
                    <span class="fw-bold text-truncate d-block">{{ prop.title }}</span>
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="fw-bold text-muted px-3">Price</td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center fw-extrabold text-primary">₹{{ prop.price | number }}</td>
                }
              </tr>
              <tr>
                <td class="fw-bold text-muted px-3">Property Type</td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center">{{ prop.type }}</td>
                }
              </tr>
              <tr>
                <td class="fw-bold text-muted px-3">Location</td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center small">{{ prop.address }}, {{ prop.city }}, {{ prop.state }}</td>
                }
              </tr>
              <tr>
                <td class="fw-bold text-muted px-3">Bedrooms</td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center">{{ prop.bedrooms }}</td>
                }
              </tr>
              <tr>
                <td class="fw-bold text-muted px-3">Bathrooms</td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center">{{ prop.bathrooms }}</td>
                }
              </tr>
              <tr>
                <td class="fw-bold text-muted px-3">Area Size</td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center">{{ prop.areaSize }} sq ft</td>
                }
              </tr>
              <tr>
                <td class="fw-bold text-muted px-3">Amenities</td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center">
                    <div class="d-flex gap-1 justify-content-center flex-wrap">
                      @for (amen of getAmenitiesList(prop); track listIndex; let listIndex = $index) {
                        <span class="badge bg-secondary bg-opacity-10 text-secondary p-1.5 small rounded-pill">{{ amen }}</span>
                      }
                    </div>
                  </td>
                }
              </tr>
              <tr>
                <td class="fw-bold text-muted px-3">Seller / Agent</td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center small">
                    <strong>{{ prop.Seller?.name }}</strong><br>
                    <span class="text-muted">{{ prop.Seller?.companyName }}</span>
                  </td>
                }
              </tr>
              <tr>
                <td></td>
                @for (prop of compareList(); track prop.id) {
                  <td class="text-center p-3">
                    <a class="btn btn-sm btn-primary rounded-pill px-3" [routerLink]="['/properties', prop.id]">Details <i class="bi bi-arrow-right"></i></a>
                  </td>
                }
              </tr>
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class PropertyCompareComponent implements OnInit {
  propertyService = inject(PropertyService);
  toastService = inject(ToastService);

  compareList = signal<Property[]>([]);
  loading = signal<boolean>(true);

  ngOnInit() {
    this.loadProperties();
  }

  loadProperties() {
    const list = localStorage.getItem('compare_properties');
    if (!list) {
      this.compareList.set([]);
      this.loading.set(false);
      return;
    }

    try {
      const ids: number[] = JSON.parse(list);
      if (ids.length === 0) {
        this.compareList.set([]);
        this.loading.set(false);
        return;
      }

      this.loading.set(true);
      const requests = ids.map(id => this.propertyService.getProperty(id));
      
      // Combine requests
      forkJoin(requests).subscribe({
        next: (results: any) => {
          this.compareList.set(results);
          this.loading.set(false);
        },
        error: (err: any) => {
          console.error(err);
          this.loading.set(false);
        }
      });
    } catch (e) {
      this.compareList.set([]);
      this.loading.set(false);
    }
  }

  getAmenitiesList(p: Property): string[] {
    if (p && p.amenities) {
      try {
        return JSON.parse(p.amenities);
      } catch (e) {
        return p.amenities.split(',');
      }
    }
    return [];
  }

  removeProperty(id: number) {
    let list = localStorage.getItem('compare_properties');
    if (list) {
      try {
        let ids: number[] = JSON.parse(list);
        ids = ids.filter(itemId => itemId !== id);
        localStorage.setItem('compare_properties', JSON.stringify(ids));
        this.compareList.update(current => current.filter(p => p.id !== id));
        this.toastService.info('Removed from comparison.');
      } catch (e) {}
    }
  }

  clearAll() {
    localStorage.removeItem('compare_properties');
    this.compareList.set([]);
    this.toastService.info('Comparison list cleared.');
  }
}
