import { Routes } from '@angular/router';
import { adminGuard } from './services/admin-auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomeComponent),
  },
  {
    path: 'products',
    loadComponent: () => import('./pages/products/products').then((m) => m.ProductsComponent),
  },
  {
    path: 'product/:id',
    loadComponent: () => import('./pages/details/details').then((m) => m.DetailsComponent),
  },
  {
    path: 'cart',
    loadComponent: () => import('./pages/cart/cart').then((m) => m.CartComponent),
  },
  {
    path: 'checkout',
    loadComponent: () => import('./pages/checkout/checkout').then((m) => m.CheckoutComponent),
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/admin-login/admin-login').then((m) => m.AdminLoginComponent),
  },
  {
    path: 'admin/login',
    redirectTo: 'login',
  },
  {
    path: 'customers',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/customers/customers').then((m) => m.CustomersComponent),
  },
  {
    path: 'orders',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/orders/orders').then((m) => m.OrdersComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
