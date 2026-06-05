import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wait for auth service to initialize
  await authService.waitForInit();

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/auth/login']);
  return false;
};

export const guestGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wait for auth service to initialize
  await authService.waitForInit();

  if (!authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/tabs/sites']);
  return false;
};

export const managerGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wait for auth service to initialize
  await authService.waitForInit();

  if (authService.canManageAttendance()) {
    return true;
  }

  router.navigate(['/tabs/sites']);
  return false;
};

export const adminGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wait for auth service to initialize
  await authService.waitForInit();

  if (authService.isAdmin()) {
    return true;
  }

  router.navigate(['/tabs/sites']);
  return false;
};
