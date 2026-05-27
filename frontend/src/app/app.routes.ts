import { Routes } from '@angular/router';
import { authGuard, adminGuard, underwriterGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/admin-shell.component').then(m => m.AdminShellComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'create-underwriter', loadComponent: () => import('./features/admin/create-underwriter/create-underwriter.component').then(m => m.CreateUnderwriterComponent) },
      { path: 'view-underwriters', loadComponent: () => import('./features/admin/view-underwriters/view-underwriters.component').then(m => m.ViewUnderwritersComponent) },
      { path: 'update-password', loadComponent: () => import('./features/admin/update-password/update-password.component').then(m => m.UpdatePasswordComponent) },
      { path: 'update-password/:id', loadComponent: () => import('./features/admin/update-password/update-password.component').then(m => m.UpdatePasswordComponent) },
      { path: 'delete-underwriter', loadComponent: () => import('./features/admin/delete-underwriter/delete-underwriter.component').then(m => m.DeleteUnderwriterComponent) },
      { path: 'view-vehicles', loadComponent: () => import('./features/admin/view-vehicles/view-vehicles.component').then(m => m.ViewVehiclesComponent) },
    ]
  },
  {
    path: 'underwriter',
    canActivate: [authGuard, underwriterGuard],
    loadComponent: () => import('./features/underwriter/underwriter-shell.component').then(m => m.UnderwriterShellComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/underwriter/dashboard/uw-dashboard.component').then(m => m.UwDashboardComponent) },
      { path: 'new-policy', loadComponent: () => import('./features/underwriter/new-policy/new-policy.component').then(m => m.NewPolicyComponent) },
      { path: 'renew-policy', loadComponent: () => import('./features/underwriter/renew-policy/renew-policy.component').then(m => m.RenewPolicyComponent) },
      { path: 'update-policy-type', loadComponent: () => import('./features/underwriter/update-policy-type/update-policy-type.component').then(m => m.UpdatePolicyTypeComponent) },
      { path: 'view-policy-type', loadComponent: () => import('./features/underwriter/view-policy-type/view-policy-type.component').then(m => m.ViewPolicyTypeComponent) },
      { path: 'delete-policy', loadComponent: () => import('./features/underwriter/delete-policy/delete-policy.component').then(m => m.DeletePolicyComponent) },
    ]
  },
  { path: '**', redirectTo: '/login' }
];
