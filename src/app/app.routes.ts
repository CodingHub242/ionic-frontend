import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tabs/sites',
    pathMatch: 'full',
  },
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./pages/auth/login/login.page').then(m => m.LoginPage),
      },
      {
        path: 'register',
        loadComponent: () => import('./pages/auth/register/register.page').then(m => m.RegisterPage),
      },
    ],
  },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tabs/tabs.page').then(m => m.TabsPage),
    children: [
      {
        path: 'sites',
        loadComponent: () => import('./pages/sites/site-list/site-list.page').then(m => m.SiteListPage),
      },
      {
        path: 'sites/:id',
        loadComponent: () => import('./pages/sites/site-detail/site-detail.page').then(m => m.SiteDetailPage),
      },
      {
        path: 'sites/:id/attendance',
        loadComponent: () => import('./pages/attendance/attendance.page').then(m => m.AttendancePage),
      },
      {
        path: 'sites/:id/manage-workers',
        loadComponent: () => import('./pages/attendance/manage-workers/manage-workers.page').then(m => m.ManageWorkersPage),
      },
      {
        path: 'sites/:id/materials',
        loadComponent: () => import('./pages/materials/materials.page').then(m => m.MaterialsPage),
      },
      {
        path: 'sites/:id/photos',
        loadComponent: () => import('./pages/photos/photos.page').then(m => m.PhotosPage),
      },
      {
        path: 'sites/:id/reports',
        loadComponent: () => import('./pages/reports/reports.page').then(m => m.ReportsPage),
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.page').then(m => m.ProfilePage),
      },
      {
        path: '',
        redirectTo: 'sites',
        pathMatch: 'full',
      },
    ],
  },
];
