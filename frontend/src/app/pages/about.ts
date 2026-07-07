import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container py-5 animate-fade-in">
      <div class="row justify-content-center text-center mb-5">
        <div class="col-lg-8">
          <span class="badge bg-success bg-opacity-10 text-success p-2 rounded-pill mb-3" style="font-size: 0.9rem;">
            UN SDG Goal 11
          </span>
          <h1 class="display-4 fw-extrabold mb-3">Sustainable Cities & Communities</h1>
          <p class="lead text-muted">
            Supporting the transition to sustainable urban planning by optimizing property discoveries and encouraging resilient, low-carbon building selections.
          </p>
        </div>
      </div>

      <div class="row g-4 mb-5">
        <div class="col-md-4">
          <div class="glass-card p-4 shadow-sm h-100">
            <h4 class="fw-bold mb-3 text-primary"><i class="bi bi-shield-heart me-2"></i>Safe & Affordable</h4>
            <p class="text-muted">
              By 2030, ensure access for all to adequate, safe and affordable housing and basic services and upgrade slums.
            </p>
          </div>
        </div>
        <div class="col-md-4">
          <div class="glass-card p-4 shadow-sm h-100">
            <h4 class="fw-bold mb-3 text-success"><i class="bi bi-tree me-2"></i>Green & Public Spaces</h4>
            <p class="text-muted">
              Provide universal access to safe, inclusive and accessible, green and public spaces, particularly for women and children, older persons and persons with disabilities.
            </p>
          </div>
        </div>
        <div class="col-md-4">
          <div class="glass-card p-4 shadow-sm h-100">
            <h4 class="fw-bold mb-3 text-warning"><i class="bi bi-activity me-2"></i>Disaster Resilience</h4>
            <p class="text-muted">
              Significantly reduce the number of deaths and the number of people affected and substantially decrease the direct economic losses caused by disasters.
            </p>
          </div>
        </div>
      </div>

      <div class="glass-card p-5 shadow-sm text-center mb-5" style="border-radius: var(--border-radius-md);">
        <h3 class="fw-bold mb-3">How SmartEstate Contributes</h3>
        <p class="text-muted max-w-3xl mx-auto">
          Our listing system calculates locations, highlights proximity to transport lines, verifies local amenities, and filters properties with energy-efficient certifications. We empower buyers to seek sustainable housings, sellers to highlight eco-features, and administrators to moderate listing legitimacy to prevent frauds and slum-exploitation.
        </p>
        <div class="mt-4">
          <span class="badge bg-primary p-2 fs-6 rounded-pill me-2">Resource Efficiency</span>
          <span class="badge bg-success p-2 fs-6 rounded-pill me-2">Smart Discovery</span>
          <span class="badge bg-warning text-dark p-2 fs-6 rounded-pill">Affordability Checks</span>
        </div>
      </div>
    </div>
  `
})
export class AboutComponent {}
