import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { Observable, tap } from 'rxjs';
import { environment } from '@env/environment';
import { User, AuthResponse } from '../models';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _storage: Storage | null = null;
  private initialized = signal(false);
  
  private currentUserSignal = signal<User | null>(null);
  private tokenSignal = signal<string | null>(null);
  
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokenSignal());
  readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');
  readonly isManager = computed(() => this.currentUserSignal()?.role === 'manager');
  readonly isWorker = computed(() => this.currentUserSignal()?.role === 'worker');
  readonly canManageAttendance = computed(() => 
    this.currentUserSignal()?.role === 'admin' || this.currentUserSignal()?.role === 'manager'
  );
  readonly isReady = computed(() => this.initialized());

  constructor(
    private http: HttpClient,
    private storage: Storage
  ) {
    this.init();
  }

  private async init() {
    this._storage = await this.storage.create();
    await this.loadStoredAuth();
    this.initialized.set(true);
  }

waitForInit(): Promise<void> {
    return new Promise((resolve) => {
      if (this.initialized()) {
        resolve();
      } else {
        const checkInit = setInterval(() => {
          if (this.initialized()) {
            clearInterval(checkInit);
            resolve();
          }
        }, 50);
      }
    });
  }

  private async loadStoredAuth() {
    const token = await this._storage?.get(TOKEN_KEY);
    const user = await this._storage?.get(USER_KEY);
    
    if (token && user) {
      this.tokenSignal.set(token);
      this.currentUserSignal.set(user);
    }
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/login`, { email, password })
      .pipe(
        tap(async (response) => {
          this.tokenSignal.set(response.token);
          this.currentUserSignal.set(response.user);
          await this._storage?.set(TOKEN_KEY, response.token);
          await this._storage?.set(USER_KEY, response.user);
        })
      );
  }

  register(data: { name: string; email: string; password: string; password_confirmation: string; phone?: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/register`, data)
      .pipe(
        tap(async (response) => {
          this.tokenSignal.set(response.token);
          this.currentUserSignal.set(response.user);
          await this._storage?.set(TOKEN_KEY, response.token);
          await this._storage?.set(USER_KEY, response.user);
        })
      );
  }

  async logout(): Promise<void> {
    try {
      await this.http.post(`${environment.apiUrl}/logout`, {}).toPromise();
    } catch (e) {
      // Ignore errors on logout
    }
    
    await this._storage?.remove(TOKEN_KEY);
    await this._storage?.remove(USER_KEY);
    this.tokenSignal.set(null);
    this.currentUserSignal.set(null);
  }

  refreshUser(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${environment.apiUrl}/me`)
      .pipe(
        tap(async (response) => {
          await this._storage?.set(USER_KEY, response.user);
          this.currentUserSignal.set(response.user);
        })
      );
  }

  updateProfile(data: { name?: string; phone?: string }): Observable<{ user: User }> {
    return this.http.put<{ user: User }>(`${environment.apiUrl}/profile`, data)
      .pipe(
        tap(async (response) => {
          await this._storage?.set(USER_KEY, response.user);
          this.currentUserSignal.set(response.user);
        })
      );
  }

  changePassword(currentPassword: string, newPassword: string, passwordConfirmation: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${environment.apiUrl}/password`, {
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: passwordConfirmation
    });
  }
}
