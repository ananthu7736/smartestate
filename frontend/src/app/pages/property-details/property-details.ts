import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PropertyService, Property } from '../../services/property.service';
import { InquiryService } from '../../services/inquiry.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-property-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './property-details.html',
  styleUrl: './property-details.css'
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
