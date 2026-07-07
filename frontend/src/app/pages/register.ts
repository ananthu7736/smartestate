import { Component, OnInit, signal, inject } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="register-wrapper py-5 min-vh-100 d-flex align-items-center" [ngClass]="getThemeClass()">
      <div class="container animate-fade-in">
        <div class="row justify-content-center">
          <div class="col-lg-8 col-md-10">
            <div class="glass-card shadow-lg p-5 bg-white bg-opacity-75" style="border-radius: var(--border-radius-lg);">
              <h3 class="fw-bold mb-1">Create Account</h3>
              <p class="text-muted mb-4">Join SmartEstate today. It's free and takes less than a minute.</p>
              
              <!-- Tab Choice -->
              <div class="d-flex mb-4 p-1 bg-light rounded-pill" style="max-width: fit-content;">
                <button class="btn rounded-pill px-4" [class.btn-primary]="role() === 'buyer'" [class.btn-light]="role() !== 'buyer'" (click)="setRole('buyer')">Buyer Profile</button>
                <button class="btn rounded-pill px-4" [class.btn-success]="role() === 'seller'" [class.btn-light]="role() !== 'seller'" (click)="setRole('seller')">Seller Profile</button>
              </div>

              <form #regForm="ngForm" (ngSubmit)="onSubmit(regForm)">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-bold small">Full Name</label>
                    <input type="text" name="name" ngModel required #nameRef="ngModel" class="form-control" placeholder="John Doe" style="border-radius: 8px;">
                    @if (nameRef.invalid && nameRef.touched) {
                      <span class="text-danger small">Full name is required.</span>
                    }
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-bold small">Email Address</label>
                    <input type="email" name="email" ngModel required email #emailRef="ngModel" class="form-control" placeholder="john@example.com" style="border-radius: 8px;">
                    @if (emailRef.invalid && emailRef.touched) {
                      <span class="text-danger small">Valid email is required.</span>
                    }
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-bold small">Phone Number</label>
                    <input type="text" name="phone" ngModel class="form-control" placeholder="+1 (555) 019-2834" style="border-radius: 8px;">
                  </div>

                  @if (role() === 'seller') {
                    <div class="col-md-6">
                      <label class="form-label fw-bold small">Company Name</label>
                      <input type="text" name="companyName" ngModel class="form-control" placeholder="Eco Real Estate Ltd." style="border-radius: 8px;">
                    </div>
                  }

                  <div class="col-md-6">
                    <label class="form-label fw-bold small">Password</label>
                    <input type="password" name="password" ngModel required minlength="6" #passRef="ngModel" class="form-control" placeholder="••••••••" style="border-radius: 8px;">
                    @if (passRef.invalid && passRef.touched) {
                      <span class="text-danger small">Password must be at least 6 characters.</span>
                    }
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-bold small">Confirm Password</label>
                    <input type="password" name="confirmPassword" ngModel required #cPassRef="ngModel" class="form-control" placeholder="••••••••" style="border-radius: 8px;">
                    @if (cPassRef.touched && regForm.value.password !== regForm.value.confirmPassword) {
                      <span class="text-danger small">Passwords do not match.</span>
                    }
                  </div>
                </div>

                <div class="form-check my-4">
                  <input class="form-check-input" type="checkbox" id="termsCheck" ngModel required name="termsCheck" #termsRef="ngModel">
                  <label class="form-check-label small text-muted" for="termsCheck">
                    I agree to the SmartEstate Terms of Service and Privacy Policy supporting SDG 11 initiatives.
                  </label>
                </div>

                <button type="submit" [disabled]="regForm.invalid || regForm.value.password !== regForm.value.confirmPassword" class="btn btn-primary w-100 py-2.5 mb-3" style="border-radius: 8px; font-weight: 600;">
                  Register New Account
                </button>

                <div class="text-center mt-3">
                  <span class="text-muted small">Already have an account? </span>
                  <a [routerLink]="['/login']" [queryParams]="{role: role()}" class="small text-decoration-none fw-bold text-primary">Sign In Here</a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-wrapper {
      transition: all 0.5s ease;
    }
    .theme-buyer {
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    }
    .theme-seller {
      background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
    }
  `]
})
export class RegisterComponent implements OnInit {
  authService = inject(AuthService);
  toastService = inject(ToastService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  role = signal<'buyer' | 'seller'>('buyer');

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['role'] && ['buyer', 'seller'].includes(params['role'])) {
        this.role.set(params['role'] as any);
      }
    });
  }

  setRole(selectedRole: 'buyer' | 'seller') {
    this.role.set(selectedRole);
  }

  getThemeClass() {
    return {
      'theme-buyer': this.role() === 'buyer',
      'theme-seller': this.role() === 'seller'
    };
  }

  onSubmit(form: any) {
    const { email, password, name, phone, companyName } = form.value;
    const regData = {
      email,
      password,
      role: this.role(),
      name,
      phone,
      companyName: this.role() === 'seller' ? companyName : undefined
    };

    this.authService.register(regData).subscribe({
      next: () => {
        this.toastService.success('Registration successful! Please log in.');
        this.router.navigate(['/login'], { queryParams: { role: this.role() } });
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Registration failed. Try again.');
      }
    });
  }
}
