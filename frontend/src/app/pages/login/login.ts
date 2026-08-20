import { Component, OnInit, signal, inject } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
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
