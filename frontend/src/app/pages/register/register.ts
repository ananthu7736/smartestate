import { Component, OnInit, signal, inject } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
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
