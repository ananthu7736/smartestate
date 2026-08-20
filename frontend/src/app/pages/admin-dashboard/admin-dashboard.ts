import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { HttpClient } from '@angular/common/http';
import { Property } from '../../services/property.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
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
