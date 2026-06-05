import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent, IonList, IonItem, IonInput, IonButton, IonText, IonSpinner, IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personAddOutline, mailOutline, lockClosedOutline, personOutline, callOutline } from 'ionicons/icons';
import { AuthService } from '@app/core/services/auth.service';

@Component({
  selector: 'app-register',
  template: `
    <ion-content class="ion-padding glass-content">
      <div class="animated-background">
        <div class="gradient-orb orb-1"></div>
        <div class="gradient-orb orb-2"></div>
        <div class="gradient-orb orb-3"></div>
      </div>
      <div class="auth-container">
        <div class="glass-card">
          <div class="auth-header">
            <h1>Create Account</h1>
            <p>Join the Construction Site Reporting app</p>
          </div>

          <form (ngSubmit)="register()">
            <ion-list lines="none">
              <ion-item class="glass-input">
                <ion-icon name="person-outline" slot="start"></ion-icon>
                <ion-input
                  type="text"
                  [(ngModel)]="name"
                  name="name"
                  placeholder="Full name"
                  required
                ></ion-input>
              </ion-item>

              <ion-item class="glass-input">
                <ion-icon name="mail-outline" slot="start"></ion-icon>
                <ion-input
                  type="email"
                  [(ngModel)]="email"
                  name="email"
                  placeholder="Email address"
                  required
                ></ion-input>
              </ion-item>

              <ion-item class="glass-input">
                <ion-icon name="call-outline" slot="start"></ion-icon>
                <ion-input
                  type="tel"
                  [(ngModel)]="phone"
                  name="phone"
                  placeholder="Phone number (optional)"
                ></ion-input>
              </ion-item>

              <ion-item class="glass-input">
                <ion-icon name="lock-closed-outline" slot="start"></ion-icon>
                <ion-input
                  type="password"
                  [(ngModel)]="password"
                  name="password"
                  placeholder="Password"
                  required
                ></ion-input>
              </ion-item>

              <ion-item class="glass-input">
                <ion-icon name="lock-closed-outline" slot="start"></ion-icon>
                <ion-input
                  type="password"
                  [(ngModel)]="passwordConfirmation"
                  name="passwordConfirmation"
                  placeholder="Confirm password"
                  required
                ></ion-input>
              </ion-item>
            </ion-list>

            @if (error()) {
              <ion-text color="danger" class="error-text">
                <p>{{ error() }}</p>
              </ion-text>
            }

            <ion-button
              expand="block"
              type="submit"
              [disabled]="loading()"
              class="register-button glass-button"
            >
              @if (loading()) {
                <ion-spinner name="crescent"></ion-spinner>
              } @else {
                Create Account
              }
            </ion-button>
          </form>

          <div class="auth-footer">
            <p>Already have an account? <a routerLink="/auth/login">Sign In</a></p>
          </div>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
.glass-content {
      --background: transparent;
      position: relative;
      overflow: hidden;
      min-height: 100vh;
      background: linear-gradient(135deg, #e85d04 0%, #222428 50%, #24243e 100%);
    }

    .animated-background {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      overflow: hidden;
      z-index: 0;
      pointer-events: none;
    }

    .gradient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.5;
      animation: float 20s infinite ease-in-out;
    }

    .orb-1 {
      width: 400px;
      height: 400px;
      background: linear-gradient(135deg, #1e3a5f 0%, #4a90d9 100%);
      top: -100px;
      left: -100px;
      animation-delay: 0s;
    }

.orb-2 {
      width: 300px;
      height: 300px;
      background: linear-gradient(135deg, #f5a623 0%, #e85d04 100%);
      bottom: 20%;
      right: 10%;
      animation-delay: -5s;
    }

    .orb-3 {
      width: 200px;
      height: 200px;
      background: linear-gradient(135deg, #2dd36f 0%, #1a8f4a 100%);
      top: 60%;
      left: 20%;
      transform: none;
      animation-delay: -10s;
    }

    @keyframes float {
      0%, 100% {
        transform: translate(0, 0) scale(1);
      }
      25% {
        transform: translate(30px, -30px) scale(1.1);
      }
      50% {
        transform: translate(-20px, 20px) scale(0.9);
      }
      75% {
        transform: translate(-30px, -20px) scale(1.05);
      }
    }
    .auth-container {
      max-width: 400px;
      margin: 0 auto;
      padding-top: 50px;
      padding-left: 20px;
      padding-right: 20px;
      position: relative;
      z-index: 1;
    }

    

     .glass-input {
      --background: rgba(255, 255, 255, 0.08);
      --border-radius: 12px;
      margin-bottom: 12px;
      --border-width: 1px;
      --border-color: rgba(255, 255, 255, 0.1);
      --background-activated: rgba(255, 255, 255, 0.15);
      --background-focused: rgba(255, 255, 255, 0.12);
      --padding-start: 12px;
      --padding-end: 12px;
      --inner-padding-start: 8px;
      --inner-padding-end: 8px;
      
      ion-icon {
        color: rgba(255, 255, 255, 0.6);
        font-size: 20px;
      }

      ion-input {
        --color: #ffffff;
        --placeholder-color: rgba(255, 255, 255, 0.5);
        --placeholder-font-weight: 400;
      }
    }
    .auth-header {
      text-align: center;
      margin-bottom: 32px;

      .auth-icon {
        font-size: 64px;
        color: var(--ion-color-primary);
        margin-bottom: 16px;
      }

      h1 {
        font-size: 1.75rem;
        font-weight: 700;
        margin: 0 0 8px 0;
        color: whitesmoke;
      }

      p {
        color: var(--ion-color-medium);
        margin: 0;
      }
    }

    ion-list {
      background: transparent;
      margin-bottom: 24px;

      ion-item {
        --background: var(--ion-color-light);
        --border-radius: 12px;
        margin-bottom: 12px;

        ion-icon {
          color: var(--ion-color-medium);
        }
      }
    }

    .error-text {
      display: block;
      text-align: center;
      margin-bottom: 16px;

      p {
        margin: 0;
        font-size: 0.9rem;
      }
    }

     .glass-button {
      --background: linear-gradient(135deg, #f5a623 0%, #e85d04 100%);
      --background-activated: linear-gradient(135deg, #d8921f 0%, #d14c03 100%);
      --background-focused: linear-gradient(135deg, #f6af39 0%, #f56b1c 100%);
      --border-radius: 12px;
      --padding-top: 16px;
      --padding-bottom: 16px;
      --color: #ffffff;
      font-weight: 600;
      font-size: 1rem;
      margin-top: 8px;
      --box-shadow: 0 4px 20px rgba(245, 166, 35, 0.4);
      --transition: all 0.3s ease;

      &:hover {
        --box-shadow: 0 6px 28px rgba(245, 166, 35, 0.5);
        transform: translateY(-2px);
      }

      ion-icon {
        margin-right: 8px;
      }
    }
    .register-button {
      --border-radius: 12px;
      --padding-top: 16px;
      --padding-bottom: 16px;
      font-weight: 600;
      margin-top: 8px;
    }

    .auth-footer {
      text-align: center;
      margin-top: 32px;

       p {
        color: rgba(255, 255, 255, 0.7);
        margin: 0;
        font-size: 0.9rem;

        a {
          color: #f5a623;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.3s ease;

          &:hover {
            color: #ffb84d;
          }
        }
      }
    }
  `],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    IonContent, IonList, IonItem, IonInput, IonButton, IonText, IonSpinner, IonIcon
  ],
})
export class RegisterPage {
  name = '';
  email = '';
  phone = '';
  password = '';
  passwordConfirmation = '';
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({ personAddOutline, mailOutline, lockClosedOutline, personOutline, callOutline });
  }

  register() {
    if (!this.name || !this.email || !this.password || !this.passwordConfirmation) {
      this.error.set('Please fill in all required fields');
      return;
    }

    if (this.password !== this.passwordConfirmation) {
      this.error.set('Passwords do not match');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.authService.register({
      name: this.name,
      email: this.email,
      password: this.password,
      password_confirmation: this.passwordConfirmation,
      phone: this.phone || undefined,
    }).subscribe({
      next: () => {
        this.router.navigate(['/tabs/sites']);
      },
      error: (err) => {
        this.loading.set(false);
        const errors = err.error?.errors;
        if (errors) {
          const firstError = Object.values(errors)[0] as string[];
          this.error.set(firstError[0]);
        } else {
          this.error.set(err.error?.message || 'Registration failed. Please try again.');
        }
      },
    });
  }
}
