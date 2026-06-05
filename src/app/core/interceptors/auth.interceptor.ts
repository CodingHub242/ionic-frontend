import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { environment } from '@env/environment';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  // Check if this is an API request
  const isApiRequest = req.url.startsWith(environment.apiUrl);

  // Set up headers object
  const headers: { [key: string]: string } = {
    Accept: 'application/json',
  };

  // Add Bearer token if user is authenticated
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Clone request with headers
  const cloned = req.clone({
    setHeaders: headers,
  });

  return next(cloned);
};
