import { Component, OnInit, signal, inject } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-wrapper py-5 min-vh-100 d-flex align-items-center" [ngClass]="getThemeClass()">
      <div class="container animate-fade-in">
        <div class="row justify-content-center">
          <div class="col-lg-10 col-md-12">
            <div class="glass-card shadow-lg overflow-hidden" style="border-radius: var(--border-radius-lg); border-color: rgba(255,255,255,0.1);">
              <div class="row g-0">
                
                <!-- Left side Illustration Panel (Dynamic Gradients) -->
                <div class="col-md-5 d-none d-md-flex flex-column justify-content-between p-5 text-white position-relative" [ngStyle]="{'background': getIllustrationGradient()}">
                  <div>
                    <h3 class="fw-bold mb-3">SmartEstate</h3>
                    <p class="opacity-75" style="font-size: 0.9rem;">
                      Promoting resilient, sustainable cities through efficient housing discovery and property listing tools.
                    </p>
                  </div>
                  
                  <div class="text-center my-4 animate-float">
                    @if (role() === 'buyer') {
                      <i class="bi bi-search-heart display-1"></i>
                      <h4 class="mt-3 fw-bold">Find & Secure</h4>
                      <p class="small opacity-75">Search locations, calculate AI recommendation scores, and wishlist your dream homes.</p>
                    } @else if (role() === 'seller') {
                      <i class="bi bi-house-add display-1"></i>
                      <h4 class="mt-3 fw-bold">Manage & Sell</h4>
                      <p class="small opacity-75">Upload multiple listing images, track view analytics, and manage buyer inquiries directly.</p>
                    } @else {
                      <i class="bi bi-shield-lock-fill display-1"></i>
                      <h4 class="mt-3 fw-bold">Moderate & Control</h4>
                      <p class="small opacity-75">Approve/reject properties, manage system users, and review platform analytics.</p>
                    }
                  </div>
                  
                  <div style="font-size: 0.8rem;" class="opacity-50">
                    UN SDG Goal 11: Sustainable Cities & Communities
                  </div>
                </div>

                <!-- Right side Form Panel -->
                <div class="col-md-7 p-5 bg-white bg-opacity-75 text-dark">
                  <!-- Portal Tabs -->
                  <ul class="nav nav-pills mb-4 gap-2 bg-light p-1 rounded-pill" style="max-width: fit-content;">
                    <li class="nav-item">
                      <button class="nav-link rounded-pill py-2 px-3 fw-semibold border-0" [class.active]="role() === 'buyer'" (click)="setRole('buyer')" style="font-size: 0.85rem;">Buyer</button>
                    </li>
                    <li class="nav-item">
                      <button class="nav-link rounded-pill py-2 px-3 fw-semibold border-0" [class.active]="role() === 'seller'" (click)="setRole('seller')" style="font-size: 0.85rem;">Seller</button>
                    </li>
                    <li class="nav-item">
                      <button class="nav-link rounded-pill py-2 px-3 fw-semibold border-0" [class.active]="role() === 'admin'" (click)="setRole('admin')" style="font-size: 0.85rem;">Admin</button>
                    </li>
                  </ul>

                  <h3 class="fw-bold mb-1">Welcome Back</h3>
                  <p class="text-muted mb-4">Please log in to your <span class="text-capitalize fw-bold text-primary">{{ role() }}</span> account.</p>

                  <form #loginForm="ngForm" (ngSubmit)="onSubmit(loginForm)">
                    <div class="mb-3">
                      <label class="form-label fw-bold small">Email Address</label>
                      <div class="input-group">
                        <span class="input-group-text bg-transparent border-end-0"><i class="bi bi-envelope"></i></span>
                        <input type="email" name="email" ngModel required email #emailRef="ngModel" class="form-control border-start-0" placeholder="name@example.com" style="border-radius: 0 8px 8px 0;">
                      </div>
                      @if (emailRef.invalid && emailRef.touched) {
                        <span class="text-danger small mt-1 d-block">Enter a valid email address.</span>
                      }
                    </div>

                    <div class="mb-3">
                      <div class="d-flex justify-content-between">
                        <label class="form-label fw-bold small">Password</label>
                        <a href="javascript:void(0)" (click)="forgotPassword()" class="small text-decoration-none text-primary">Forgot Password?</a>
                      </div>
                      <div class="input-group">
                        <span class="input-group-text bg-transparent border-end-0"><i class="bi bi-lock"></i></span>
                        <input type="password" name="password" ngModel required minlength="6" #passRef="ngModel" class="form-control border-start-0" placeholder="••••••••" style="border-radius: 0 8px 8px 0;">
                      </div>
                      @if (passRef.invalid && passRef.touched) {
                        <span class="text-danger small mt-1 d-block">Password must be at least 6 characters.</span>
                      }
                    </div>

                    <div class="d-flex justify-content-between align-items-center mb-4">
                      <div class="form-check">
                        <input class="form-check-input" type="checkbox" id="rememberMe" [(ngModel)]="rememberMe" name="rememberMe">
                        <label class="form-check-label small" for="rememberMe">Remember Me</label>
                      </div>
                    </div>

                    <button type="submit" [disabled]="loginForm.invalid" class="btn btn-primary w-100 py-2.5 mb-3" style="border-radius: 8px; font-weight: 600;">
                      Sign In to Portal
                    </button>

                    <!-- Social Login -->
                    @if (role() !== 'admin') {
                      <div class="text-center my-3">
                        <span class="text-muted small px-2 position-relative bg-white" style="z-index: 1;">or sign in with</span>
                        <hr class="my-0 w-100 position-absolute" style="top: 50%; left: 0; z-index: 0; transform: translateY(-50%);">
                      </div>

                      <div class="row g-2 mb-4">
                        <div class="col-6">
                          <button type="button" class="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2" (click)="socialLogin('Google')" style="border-radius: 8px; font-size: 0.85rem;">
                            <i class="bi bi-google text-danger"></i> Google
                          </button>
                        </div>
                        <div class="col-6">
                          <button type="button" class="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2" (click)="socialLogin('Facebook')" style="border-radius: 8px; font-size: 0.85rem;">
                            <i class="bi bi-facebook text-primary"></i> Facebook
                          </button>
                        </div>
                      </div>

                      <div class="text-center mt-3">
                        <span class="text-muted small">Don't have an account? </span>
                        <a [routerLink]="['/register']" [queryParams]="{role: role()}" class="small text-decoration-none fw-bold text-primary">Register Here</a>
                      </div>
                    }
                  </form>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      transition: all 0.5s ease;
    }
    .theme-buyer {
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    }
    .theme-seller {
      background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
    }
    .theme-admin {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    }
    .nav-pills .nav-link {
      color: var(--text-secondary);
    }
    .nav-pills .nav-link.active {
      background-color: var(--primary-color) !important;
      color: white !important;
    }
  `]
})
export class LoginComponent implements OnInit {
  authService = inject(AuthService);
  toastService = inject(ToastService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  role = signal<'buyer' | 'seller' | 'admin'>('buyer');
  rememberMe = false;

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['role'] && ['buyer', 'seller', 'admin'].includes(params['role'])) {
        this.role.set(params['role'] as any);
      }
    });
  }

  setRole(selectedRole: 'buyer' | 'seller' | 'admin') {
    this.role.set(selectedRole);
  }

  getThemeClass() {
    return {
      'theme-buyer': this.role() === 'buyer',
      'theme-seller': this.role() === 'seller',
      'theme-admin': this.role() === 'admin'
    };
  }

  getIllustrationGradient() {
    if (this.role() === 'buyer') {
      return 'linear-gradient(135deg, #2563eb, #1d4ed8)';
    } else if (this.role() === 'seller') {
      return 'linear-gradient(135deg, #10b981, #047857)';
    } else {
      return 'linear-gradient(135deg, #1e293b, #0f172a)';
    }
  }

  onSubmit(form: any) {
    const { email, password } = form.value;
    
    this.authService.login({ email, password }).subscribe({
      next: (user) => {
        this.toastService.success(`Welcome back, ${user.name}!`);
        if (user.role === 'buyer') {
          this.router.navigate(['/buyer/dashboard']);
        } else if (user.role === 'seller') {
          this.router.navigate(['/seller/dashboard']);
        } else if (user.role === 'admin') {
          this.router.navigate(['/admin/dashboard']);
        }
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Login failed. Please check credentials.');
      }
    });
  }

  forgotPassword() {
    this.toastService.info('Forgot Password link has been sent to your email (Mocked)');
  }

  socialLogin(provider: string) {
    this.toastService.info(`Connecting via ${provider} OAuth authentication...`);
  }
}
