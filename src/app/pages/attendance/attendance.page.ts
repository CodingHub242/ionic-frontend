import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon,
  IonList, IonItem, IonLabel, IonSpinner, IonRefresher, IonRefresherContent,
  IonText, AlertController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logInOutline, logOutOutline, timeOutline, locationOutline, personOutline } from 'ionicons/icons';
import { AttendanceService } from '@app/core/services/attendance.service';
import { AuthService } from '@app/core/services/auth.service';
import { Attendance } from '@app/core/models';
import { Geolocation } from '@capacitor/geolocation';

@Component({
  selector: 'app-attendance',
  template: `
    <ion-header class="page-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/tabs/sites/' + siteId"></ion-back-button>
        </ion-buttons>
        <ion-title>My Attendance</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="doRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      @if (loading()) {
        <div class="loading-container">
          <ion-spinner name="crescent"></ion-spinner>
        </div>
      } @else {
        <!-- Current Status Card -->
        <ion-card class="status-card">
          <ion-card-content>
            @if (currentAttendance() && !currentAttendance()!.check_out) {
              <div class="checked-in-status">
                <div class="status-icon success">
                  <ion-icon name="log-in-outline"></ion-icon>
                </div>
                <h2>You are Checked In</h2>
                <p>Since {{ currentAttendance()!.check_in | date:'shortTime' }}</p>
                @if (currentAttendance()!.checked_by_user) {
                  <p class="checked-by-badge">
                    <ion-icon name="person-outline"></ion-icon>
                    Checked in by {{ currentAttendance()!.checked_by_user!.name }}
                  </p>
                }
                <ion-button
                  expand="block"
                  color="danger"
                  (click)="checkOut()"
                  [disabled]="actionLoading()"
                  class="action-button check-out"
                >
                  @if (actionLoading()) {
                    <ion-spinner name="crescent"></ion-spinner>
                  } @else {
                    <ion-icon name="log-out-outline" slot="start"></ion-icon>
                    Check Out
                  }
                </ion-button>
              </div>
            } @else {
              <div class="not-checked-in-status">
                <div class="status-icon">
                  <ion-icon name="time-outline"></ion-icon>
                </div>
                <h2>Not Checked In</h2>
                <p>Tap below to check in to this site</p>
                <ion-button
                  expand="block"
                  (click)="checkIn()"
                  [disabled]="actionLoading()"
                  class="action-button check-in"
                >
                  @if (actionLoading()) {
                    <ion-spinner name="crescent"></ion-spinner>
                  } @else {
                    <ion-icon name="log-in-outline" slot="start"></ion-icon>
                    Check In
                  }
                </ion-button>
              </div>
            }
          </ion-card-content>
        </ion-card>

        <!-- Today's Summary -->
        @if (currentAttendance()?.check_out) {
          <ion-card>
            <ion-card-header>
              <ion-card-title>Today&apos;s Summary</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <div class="summary-grid">
                <div class="summary-item">
                  <span class="label">Check In</span>
                  <span class="value">{{ currentAttendance()!.check_in | date:'shortTime' }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Check Out</span>
                  <span class="value">{{ currentAttendance()!.check_out | date:'shortTime' }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Hours Worked</span>
                  <span class="value">{{ currentAttendance()!.hours_worked | number:'1.1-2' }}h</span>
                </div>
              </div>
            </ion-card-content>
          </ion-card>
        }

        <!-- Recent History -->
        <ion-card>
          <ion-card-header>
            <ion-card-title>Recent History</ion-card-title>
          </ion-card-header>
          <ion-card-content class="no-padding">
            @if (history().length === 0) {
              <div class="empty-state small">
                <ion-icon name="time-outline"></ion-icon>
                <p>No attendance history yet</p>
              </div>
            } @else {
              <ion-list lines="full">
                @for (record of history(); track record.id) {
                  <ion-item>
                    <ion-label>
                      <h3>{{ record.date | date:'EEEE, MMM d' }}</h3>
                      <p>
                        {{ record.check_in | date:'shortTime' }} -
                        {{ record.check_out ? (record.check_out | date:'shortTime') : 'In progress' }}
                        @if (record.hours_worked) {
                          <span class="hours">({{ record.hours_worked | number:'1.1-2' }}h)</span>
                        }
                      </p>
                    </ion-label>
                    @if (record.checked_by_user) {
                      <ion-text slot="end" color="medium" class="checked-by-text">
                        By {{ record.checked_by_user.name }}
                      </ion-text>
                    }
                  </ion-item>
                }
              </ion-list>
            }
          </ion-card-content>
        </ion-card>
      }
    </ion-content>
  `,
  styles: [`
    ion-content {
      --background: whitesmoke;
    }
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 200px;
    }

    .status-card {
    border: 1px solid;
      ion-card-content {
        text-align: center;
        padding: 32px 16px;
      }

      .status-icon {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: var(--ion-color-light);
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 16px;

        ion-icon {
          font-size: 40px;
          color: var(--ion-color-medium);
        }

        &.success {
          background: rgba(45, 211, 111, 0.15);

          ion-icon {
            color: var(--ion-color-success);
          }
        }
      }

      h2 {
        font-size: 1.25rem;
        font-weight: 600;
        margin: 0 0 8px 0;
      }

      p {
        color: var(--ion-color-medium);
        margin: 0 0 24px 0;
      }
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;

      .summary-item {
        text-align: center;

        .label {
          display: block;
          font-size: 0.75rem;
          color: var(--ion-color-medium);
          text-transform: uppercase;
          margin-bottom: 4px;
        }

        .value {
          font-size: 1.1rem;
          font-weight: 600;
        }
      }
    }

    .no-padding {
      padding: 0;
    }

    .empty-state.small {
      padding: 24px;

      ion-icon {
        font-size: 48px;
      }

      p {
        margin: 8px 0 0 0;
      }
    }

    .hours {
      color: var(--ion-color-primary);
      font-weight: 500;
    }

    .checked-by-text {
      font-size: 0.75rem;
    }
  `],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon,
    IonList, IonItem, IonLabel, IonSpinner, IonRefresher, IonRefresherContent, IonText
  ],
})
export class AttendancePage implements OnInit {
  siteId!: number;
  currentAttendance = signal<Attendance | null>(null);
  history = signal<Attendance[]>([]);
  loading = signal(false);
  actionLoading = signal(false);

  constructor(
    private route: ActivatedRoute,
    private attendanceService: AttendanceService,
    private authService: AuthService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ logInOutline, logOutOutline, timeOutline, locationOutline, personOutline });
  }

  ngOnInit() {
    this.siteId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    const today = new Date().toISOString().split('T')[0];
    
    // Load today's attendance
    this.attendanceService.getSiteAttendance(this.siteId, { date: today }).subscribe({
      next: (response) => {
        const userId = this.authService.currentUser()?.id;
        const myAttendance = response.data.find(a => a.user_id === userId);
        this.currentAttendance.set(myAttendance || null);
      },
    });

    // Load history
    this.attendanceService.getMyHistory().subscribe({
      next: (response) => {
        this.history.set(response.data.slice(0, 10));
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  async checkIn() {
    this.actionLoading.set(true);

    let latitude: number | undefined;
    let longitude: number | undefined;

    try {
      const position = await Geolocation.getCurrentPosition();
      latitude = position.coords.latitude;
      longitude = position.coords.longitude;
    } catch (e) {
      // Location not available, continue without it
    }

    this.attendanceService.checkIn(this.siteId, { latitude, longitude }).subscribe({
      next: (attendance) => {
        this.currentAttendance.set(attendance);
        this.actionLoading.set(false);
        this.showToast('Checked in successfully!');
      },
      error: (err) => {
        this.actionLoading.set(false);
        this.showToast(err.error?.message || 'Failed to check in', 'danger');
      },
    });
  }

  async checkOut() {
    const alert = await this.alertController.create({
      header: 'Check Out',
      message: 'Are you sure you want to check out?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Check Out',
          handler: () => this.performCheckOut(),
        },
      ],
    });
    await alert.present();
  }

  private async performCheckOut() {
    if (!this.currentAttendance()) return;

    this.actionLoading.set(true);

    let latitude: number | undefined;
    let longitude: number | undefined;

    try {
      const position = await Geolocation.getCurrentPosition();
      latitude = position.coords.latitude;
      longitude = position.coords.longitude;
    } catch (e) {
      // Location not available
    }

    this.attendanceService.checkOut(this.currentAttendance()!.id, { latitude, longitude }).subscribe({
      next: (attendance) => {
        this.currentAttendance.set(attendance);
        this.actionLoading.set(false);
        this.showToast('Checked out successfully!');
        this.loadData();
      },
      error: (err) => {
        this.actionLoading.set(false);
        this.showToast(err.error?.message || 'Failed to check out', 'danger');
      },
    });
  }

  doRefresh(event: any) {
    this.loadData();
    setTimeout(() => event.target.complete(), 1000);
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
