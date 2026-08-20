import { Component, OnInit, AfterViewInit, signal, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PropertyService, Property } from '../../services/property.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './landing.html',
  styleUrl: './landing.css'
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
