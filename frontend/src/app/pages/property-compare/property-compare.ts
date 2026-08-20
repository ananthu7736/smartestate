import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PropertyService, Property } from '../../services/property.service';
import { ToastService } from '../../services/toast.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-property-compare',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './property-compare.html',
  styleUrl: './property-compare.css'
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
