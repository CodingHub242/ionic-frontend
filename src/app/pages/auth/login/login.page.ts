import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel,
  IonInput, IonButton, IonText, IonSpinner, IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logInOutline, mailOutline, lockClosedOutline, constructOutline, personOutline } from 'ionicons/icons';
import { AuthService } from '@app/core/services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <ion-content class="glass-content">
      <div class="animated-background">
        <div class="gradient-orb orb-1"></div>
        <div class="gradient-orb orb-2"></div>
        <div class="gradient-orb orb-3"></div>
      </div>
      
      <div class="auth-container">
        <div class="glass-card">
          <div class="auth-header">
            <h1>Construct<sup>ME</sup></h1>
            <p>Sign in to manage your projects</p>
          </div>

          <form (ngSubmit)="login()">
            <ion-list lines="none">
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
                <ion-icon name="lock-closed-outline" slot="start"></ion-icon>
                <ion-input
                  type="password"
                  [(ngModel)]="password"
                  name="password"
                  placeholder="Password"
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
              class="glass-button"
            >
              @if (loading()) {
                <ion-spinner name="crescent"></ion-spinner>
              } @else {
                <ion-icon name="log-in-outline" slot="start"></ion-icon>
                Sign In
              }
            </ion-button>
          </form>

          <div class="auth-footer">
            <p>Don't have an account? <a routerLink="/auth/register">Sign Up</a></p>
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
      background: linear-gradient(135deg, #222428 0%, #1e3a5f 100%);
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
      padding-top: 80px;
      padding-left: 20px;
      padding-right: 20px;
      position: relative;
      z-index: 1;
    }

    .glass-card {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-radius: 24px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      padding: 32px 24px;
    }

    .auth-header {
      text-align: center;
      margin-bottom: 32px;

      .icon-container {
        width: 80px;
        height: 80px;
        margin: 0 auto 20px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(255, 255, 255, 0.2);
      }

      .auth-icon {
        font-size: 40px;
        color: #f5a623;
      }

      h1 {
        font-size: 1.75rem;
        font-weight: 700;
        margin: 0 0 8px 0;
        color: #ffffff;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      }

      p {
        color: rgba(255, 255, 255, 0.7);
        margin: 0;
        font-size: 0.95rem;
      }
    }

    ion-list {
      background: transparent;
      margin-bottom: 24px;
      --ion-item-background: transparent;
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

    .error-text {
      display: block;
      text-align: center;
      margin-bottom: 16px;

      p {
        margin: 0;
        font-size: 0.9rem;
        color: #ff6b6b;
        background: rgba(255, 107, 107, 0.1);
        padding: 8px 12px;
        border-radius: 8px;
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

    .auth-footer {
      text-align: center;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);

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

    /* Mobile responsive */
    @media (max-width: 480px) {
      .auth-container {
        padding-top: 40px;
        padding-left: 16px;
        padding-right: 16px;
      }

      .glass-card {
        padding: 24px 16px;
      }

      .icon-container {
        width: 64px !important;
        height: 64px !important;
      }

      .auth-icon {
        font-size: 32px !important;
      }

      h1 {
        font-size: 1.5rem !important;
      }

      .gradient-orb {
        filter: blur(60px);
      }

      .orb-1 {
        width: 250px;
        height: 250px;
      }

      .orb-2 {
        width: 200px;
        height: 200px;
      }

      .orb-3 {
        width: 150px;
        height: 150px;
      }
    }
  `],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel,
    IonInput, IonButton, IonText, IonSpinner, IonIcon
  ],
})
export class LoginPage {
  email = '';
  password = '';
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({ logInOutline, mailOutline, lockClosedOutline });
  }

  login() {
    if (!this.email || !this.password) {
      this.error.set('Please enter email and password');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.router.navigate(['/tabs/sites']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Login failed. Please try again.');
      },
    });
  }
}
