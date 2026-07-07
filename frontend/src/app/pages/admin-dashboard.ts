import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { HttpClient } from '@angular/common/http';
import { Property } from '../services/property.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 class="fw-bold mb-0">Platform Administration</h2>
          <p class="text-muted mb-0">Moderate listings, toggle user account access, and view statistics.</p>
        </div>
        <button class="btn btn-outline-primary rounded-pill" (click)="generateReport()">
          <i class="bi bi-file-earmark-bar-graph me-1"></i> Generate System Report
        </button>
      </div>

      <!-- Analytics Summary Row -->
      <div class="row g-3 mb-5">
        <div class="col-md-3 col-sm-6">
          <div class="glass-card p-4 shadow-sm text-center">
            <h5 class="text-muted small fw-bold text-uppercase">Total Buyers</h5>
            <h2 class="fw-extrabold text-primary mb-0">{{ analytics.summary.totalBuyers }}</h2>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="glass-card p-4 shadow-sm text-center">
            <h5 class="text-muted small fw-bold text-uppercase">Total Sellers</h5>
            <h2 class="fw-extrabold text-success mb-0">{{ analytics.summary.totalSellers }}</h2>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="glass-card p-4 shadow-sm text-center">
            <h5 class="text-muted small fw-bold text-uppercase">Total Properties</h5>
            <h2 class="fw-extrabold text-warning mb-0">{{ analytics.summary.totalProperties }}</h2>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="glass-card p-4 shadow-sm text-center">
            <h5 class="text-muted small fw-bold text-uppercase">Active Resilient Listings</h5>
            <h2 class="fw-extrabold text-info mb-0">{{ analytics.summary.activeListings }}</h2>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-12">
          <div class="glass-card p-4 shadow-sm">
            <ul class="nav nav-tabs mb-4 gap-2 border-bottom-0">
              <li class="nav-item">
                <button class="nav-link px-4 fw-bold active border-0 rounded-pill" [class.bg-primary]="activeTab === 'approvals'" [class.text-white]="activeTab === 'approvals'" (click)="activeTab = 'approvals'">
                  Approval Queue 
                  @if (pendingProperties().length > 0) {
                    <span class="badge bg-danger ms-1">{{ pendingProperties().length }}</span>
                  }
                </button>
              </li>
              <li class="nav-item">
                <button class="nav-link px-4 fw-bold border-0 rounded-pill" [class.bg-primary]="activeTab === 'users'" [class.text-white]="activeTab === 'users'" (click)="activeTab = 'users'">User Management</button>
              </li>
              <li class="nav-item">
                <button class="nav-link px-4 fw-bold border-0 rounded-pill" [class.bg-primary]="activeTab === 'properties'" [class.text-white]="activeTab === 'properties'" (click)="activeTab = 'properties'">All Listings</button>
              </li>
            </ul>

            <!-- Approvals Queue -->
            @if (activeTab === 'approvals') {
              @if (pendingProperties().length === 0) {
                <div class="text-center py-5 text-muted">
                  <i class="bi bi-clipboard2-check fs-1 d-block mb-2"></i>
                  No listings currently pending moderation approval.
                </div>
              } @else {
                <div class="table-responsive">
                  <table class="table align-middle">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Type</th>
                        <th>Seller</th>
                        <th>Price</th>
                        <th>Location</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (prop of pendingProperties(); track prop.id) {
                        <tr>
                          <td>
                            <div class="d-flex align-items-center gap-2">
                              <img [src]="prop.images && prop.images.length > 0 ? 'http://localhost:5000' + prop.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=80&q=80'" class="rounded" style="width: 50px; height: 50px; object-fit: cover;" alt="Thumb">
                              <span class="fw-bold">{{ prop.title }}</span>
                            </div>
                          </td>
                          <td>{{ prop.type }}</td>
                          <td>{{ prop.Seller?.name }}</td>
                          <td>₹{{ prop.price | number }}</td>
                          <td>{{ prop.city }}, {{ prop.state }}</td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-success rounded-pill me-1" (click)="approveListing(prop.id!)">Approve</button>
                            <button class="btn btn-sm btn-danger rounded-pill" (click)="rejectListing(prop.id!)">Reject</button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            }

            <!-- User Management -->
            @if (activeTab === 'users') {
              @if (usersList().length === 0) {
                <div class="text-center py-5 text-muted">
                  No registered users on the system.
                </div>
              } @else {
                <div class="table-responsive">
                  <table class="table align-middle">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th>Status</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (usr of usersList(); track usr.id) {
                        <tr>
                          <td>#{{ usr.id }}</td>
                          <td><span class="fw-bold">{{ usr.email }}</span></td>
                          <td>
                            <span class="badge text-uppercase" [ngClass]="{
                              'bg-primary': usr.role === 'buyer',
                              'bg-success': usr.role === 'seller',
                              'bg-dark': usr.role === 'admin'
                            }">{{ usr.role }}</span>
                          </td>
                          <td>{{ usr.createdAt | date:'mediumDate' }}</td>
                          <td>
                            <span class="badge rounded-pill" [ngClass]="usr.status === 'active' ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'">
                              {{ usr.status }}
                            </span>
                          </td>
                          <td class="text-end">
                            @if (usr.role !== 'admin') {
                              <button class="btn btn-sm" [ngClass]="usr.status === 'active' ? 'btn-outline-danger' : 'btn-outline-success'" (click)="toggleUserStatus(usr.id)">
                                {{ usr.status === 'active' ? 'Deactivate' : 'Activate' }}
                              </button>
                            } @else {
                              <span class="text-muted small">System Guard</span>
                            }
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            }

            <!-- All Listings Management -->
            @if (activeTab === 'properties') {
              @if (propertiesList().length === 0) {
                <div class="text-center py-5 text-muted">
                  No properties registered.
                </div>
              } @else {
                <div class="table-responsive">
                  <table class="table align-middle">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Price</th>
                        <th>Views</th>
                        <th>Status</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (prop of propertiesList(); track prop.id) {
                        <tr>
                          <td>
                            <div class="d-flex align-items-center gap-2">
                              <img [src]="prop.images && prop.images.length > 0 ? 'http://localhost:5000' + prop.images[0].imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=80&q=80'" class="rounded" style="width: 50px; height: 50px; object-fit: cover;" alt="Thumb">
                              <span class="fw-bold">{{ prop.title }}</span>
                            </div>
                          </td>
                          <td>₹{{ prop.price | number }}</td>
                          <td>{{ prop.viewsCount }}</td>
                          <td>
                            <span class="badge text-capitalize" [ngClass]="{
                              'bg-warning text-dark': prop.status === 'pending',
                              'bg-success': prop.status === 'approved',
                              'bg-danger': prop.status === 'rejected'
                            }">{{ prop.status }}</span>
                          </td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-outline-danger rounded-pill" (click)="removeListing(prop.id!)">Delete Listing</button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            }
          </div>
        </div>
      </div>

    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  authService = inject(AuthService);
  toastService = inject(ToastService);
  http = inject(HttpClient);

  activeTab = 'approvals';
  
  pendingProperties = signal<Property[]>([]);
  usersList = signal<any[]>([]);
  propertiesList = signal<Property[]>([]);

  analytics = {
    summary: {
      totalBuyers: 0,
      totalSellers: 0,
      totalProperties: 0,
      activeListings: 0
    }
  };

  ngOnInit() {
    this.loadAdminData();
  }

  loadAdminData() {
    // Fetch approvals
    this.http.get<Property[]>('http://localhost:5000/api/admin/properties/pending').subscribe({
      next: (list) => this.pendingProperties.set(list),
      error: (err) => console.error(err)
    });

    // Fetch users
    this.http.get<any[]>('http://localhost:5000/api/admin/users').subscribe({
      next: (list) => this.usersList.set(list),
      error: (err) => console.error(err)
    });

    // Fetch all listings
    this.http.get<Property[]>('http://localhost:5000/api/properties?all=true').subscribe({
      next: (list) => this.propertiesList.set(list),
      error: (err) => console.error(err)
    });

    // Fetch platform statistics
    this.http.get<any>('http://localhost:5000/api/admin/analytics').subscribe({
      next: (data) => {
        this.analytics.summary = data.summary;
      },
      error: (err) => console.error(err)
    });
  }

  approveListing(id: number) {
    this.http.post(`http://localhost:5000/api/admin/properties/${id}/approve`, {}).subscribe({
      next: () => {
        this.toastService.success('Property approved successfully.');
        this.loadAdminData();
      },
      error: (err) => this.toastService.error('Failed to approve property.')
    });
  }

  rejectListing(id: number) {
    this.http.post(`http://localhost:5000/api/admin/properties/${id}/reject`, {}).subscribe({
      next: () => {
        this.toastService.success('Property listing rejected by moderation.');
        this.loadAdminData();
      },
      error: (err) => this.toastService.error('Failed to reject property.')
    });
  }

  toggleUserStatus(id: number) {
    this.http.put(`http://localhost:5000/api/admin/users/${id}/status`, {}).subscribe({
      next: (res: any) => {
        this.toastService.success(res.message || 'User status updated.');
        this.loadAdminData();
      },
      error: (err) => this.toastService.error('Failed to change user status.')
    });
  }

  removeListing(id: number) {
    if (confirm('Are you sure you want to delete this listing from the system?')) {
      this.http.delete(`http://localhost:5000/api/properties/${id}`).subscribe({
        next: () => {
          this.toastService.success('Fraudulent listing removed successfully.');
          this.loadAdminData();
        },
        error: (err) => this.toastService.error('Failed to delete listing.')
      });
    }
  }

  generateReport() {
    this.toastService.success('Compiling statistics... CSV System report has been generated (Mocked).');
  }
}
