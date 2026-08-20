import { Routes } from '@angular/router';
import { LandingComponent } from './pages/landing/landing';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';
import { AboutComponent } from './pages/about/about';
import { PropertyListComponent } from './pages/property-list/property-list';
import { PropertyDetailsComponent } from './pages/property-details/property-details';
import { PropertyCompareComponent } from './pages/property-compare/property-compare';
import { BuyerDashboardComponent } from './pages/buyer-dashboard/buyer-dashboard';
import { SellerDashboardComponent } from './pages/seller-dashboard/seller-dashboard';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard';
import { buyerGuard, sellerGuard, adminGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'about', component: AboutComponent },
  { path: 'properties', component: PropertyListComponent },
  { path: 'properties/:id', component: PropertyDetailsComponent },
  { path: 'compare', component: PropertyCompareComponent },
  
 
  { path: 'buyer/dashboard', component: BuyerDashboardComponent, canActivate: [buyerGuard] },
  { path: 'seller/dashboard', component: SellerDashboardComponent, canActivate: [sellerGuard] },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [adminGuard] },
  
  { path: '**', redirectTo: '' }
];
