import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel,
  IonAvatar, IonIcon, IonButton, IonCard, IonCardHeader, IonCardTitle,
  IonCardContent, IonInput, IonSpinner, AlertController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personOutline, mailOutline, callOutline, lockClosedOutline, logOutOutline, chevronForwardOutline } from 'ionicons/icons';
import { AuthService } from '@app/core/services/auth.service';

@Component({
  selector: 'app-profile',
  template: `
    <ion-header class="page-header">
      <ion-toolbar>
        <ion-title>Profile</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Profile Header -->
      <ion-card>
        <ion-card-content>
          <div class="profile-header">
            <ion-avatar>
              @if (authService.currentUser()?.avatar) {
                <img [src]="authService.currentUser()?.avatar" alt="Avatar">
              } @else {
                <div class="avatar-placeholder">
                  <ion-icon name="person-outline"></ion-icon>
                </div>
              }
            </ion-avatar>
            <div class="profile-info">
              <h2>{{ authService.currentUser()?.name }}</h2>
              <p>{{ authService.currentUser()?.email }}</p>
              <span class="role-badge" [ngClass]="authService.currentUser()?.role">
                {{ authService.currentUser()?.role | titlecase }}
              </span>
            </div>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- Profile Details -->
      <ion-list lines="full">
        <ion-item>
          <ion-icon name="mail-outline" slot="start" color="primary"></ion-icon>
          <ion-label>
            <p>Email</p>
            <h2>{{ authService.currentUser()?.email }}</h2>
          </ion-label>
        </ion-item>

        <ion-item>
          <ion-icon name="call-outline" slot="start" color="primary"></ion-icon>
          <ion-label>
            <p>Phone</p>
            <h2>{{ authService.currentUser()?.phone || 'Not set' }}</h2>
          </ion-label>
        </ion-item>
      </ion-list>

      <!-- Actions -->
      <ion-list lines="full" class="actions-list">
        <ion-item button (click)="changePassword()" detail>
          <ion-icon name="lock-closed-outline" slot="start" color="tertiary"></ion-icon>
          <ion-label>Change Password</ion-label>
        </ion-item>

        <ion-item button (click)="logout()" detail>
          <ion-icon name="log-out-outline" slot="start" color="danger"></ion-icon>
          <ion-label color="danger">Logout</ion-label>
        </ion-item>
      </ion-list>

      <!-- App Info -->
     <!-- <div class="app-info">
        <p>Construction Site Reporter</p>
        <p class="version">Version 1.0.0</p>
      </div>-->
    </ion-content>
  `,
  styles: [`
    .profile-header {
      display: flex;
      align-items: center;
      gap: 16px;

      ion-avatar {
        width: 72px;
        height: 72px;
      }

      .avatar-placeholder {
        width: 100%;
        height: 100%;
        background: var(--ion-color-light);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;

        ion-icon {
          font-size: 36px;
          color: var(--ion-color-medium);
        }
      }

      .profile-info {
        h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0 0 4px 0;
        }

        p {
          font-size: 0.9rem;
          color: var(--ion-color-medium);
          margin: 0 0 8px 0;
        }
      }
    }

    ion-list {
      margin-top: 16px;

      ion-item {
        --padding-start: 16px;
        --padding-end: 16px;

        p {
          font-size: 0.75rem;
          color: var(--ion-color-medium);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        h2 {
          font-size: 1rem;
        }
      }
    }

    .actions-list {
      margin-top: 24px;
    }

    .app-info {
      text-align: center;
      padding: 32px 16px;
      color: var(--ion-color-medium);

      p {
        margin: 0;
        font-size: 0.9rem;
      }

      .version {
        font-size: 0.75rem;
        margin-top: 4px;
      }
    }
  `],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel,
    IonAvatar, IonIcon, IonButton, IonCard, IonCardHeader, IonCardTitle,
    IonCardContent, IonInput, IonSpinner
  ],
})
export class ProfilePage {
  constructor(
    public authService: AuthService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ personOutline, mailOutline, callOutline, lockClosedOutline, logOutOutline, chevronForwardOutline });
  }

  async changePassword() {
    const alert = await this.alertController.create({
      header: 'Change Password',
      inputs: [
        {
          name: 'current_password',
          type: 'password',
          placeholder: 'Current password',
        },
        {
          name: 'new_password',
          type: 'password',
          placeholder: 'New password',
        },
        {
          name: 'confirm_password',
          type: 'password',
          placeholder: 'Confirm new password',
        },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Change',
          handler: (data) => {
            if (data.new_password !== data.confirm_password) {
              this.showToast('Passwords do not match', 'danger');
              return false;
            }
            this.performPasswordChange(data.current_password, data.new_password, data.confirm_password);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  private performPasswordChange(current: string, newPass: string, confirm: string) {
    this.authService.changePassword(current, newPass, confirm).subscribe({
      next: () => {
        this.showToast('Password changed successfully!');
      },
      error: (err) => {
        this.showToast(err.error?.message || 'Failed to change password', 'danger');
      },
    });
  }

  async logout() {
    const alert = await this.alertController.create({
      header: 'Logout',
      message: 'Are you sure you want to logout?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Logout',
          handler: async () => {
            await this.authService.logout();
            this.router.navigate(['/auth/login']);
          },
        },
      ],
    });
    await alert.present();
  }

  private async showToast(message: string, color: string = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}
