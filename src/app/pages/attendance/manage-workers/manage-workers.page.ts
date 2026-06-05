import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon,
  IonList, IonItem, IonLabel, IonAvatar, IonSpinner, IonRefresher, IonRefresherContent,
  IonText, AlertController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logInOutline, logOutOutline, personOutline, peopleOutline, checkmarkCircle, closeCircle } from 'ionicons/icons';
import { AttendanceService } from '@app/core/services/attendance.service';
import { SiteService } from '@app/core/services/site.service';
import { User, WorkerAttendanceStatus } from '@app/core/models';

@Component({
  selector: 'app-manage-workers',
  template: `
    <ion-header class="page-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/tabs/sites/' + siteId"></ion-back-button>
        </ion-buttons>
        <ion-title>Manage Workers</ion-title>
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
        <!-- Summary Card -->
        <ion-card>
          <ion-card-content>
            <div class="stats-grid">
              <div class="stats-card">
                <span class="stat-value">{{ summary().total_workers }}</span>
                <span class="stat-label">Total</span>
              </div>
              <div class="stats-card">
                <span class="stat-value" style="color: var(--ion-color-success)">{{ summary().checked_in }}</span>
                <span class="stat-label">Checked In</span>
              </div>
              <div class="stats-card">
                <span class="stat-value" style="color: var(--ion-color-danger)">{{ summary().not_checked_in }}</span>
                <span class="stat-label">Not In</span>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Workers List -->
        @if (workers().length === 0) {
          <div class="empty-state">
            <ion-icon name="people-outline"></ion-icon>
            <h3>No Workers Assigned</h3>
            <p>No workers are assigned to this site yet.</p>
          </div>
        } @else {
          <ion-list lines="full">
            @for (worker of workers(); track worker.user.id) {
              <ion-item class="worker-item">
                <ion-avatar slot="start">
                  @if (worker.user.avatar) {
                    <img [src]="worker.user.avatar" [alt]="worker.user.name">
                  } @else {
                    <div class="avatar-placeholder">
                      <ion-icon name="person-outline"></ion-icon>
                    </div>
                  }
                </ion-avatar>
                <ion-label>
                  <h2>{{ worker.user.name }}</h2>
                  <p>
                    <span class="role-badge" [ngClass]="worker.user.role">{{ worker.user.role }}</span>
                    @if (worker.attendance) {
                      <span class="time-info">
                        In: {{ worker.attendance.check_in | date:'shortTime' }}
                        @if (worker.attendance.check_out) {
                          - Out: {{ worker.attendance.check_out | date:'shortTime' }}
                        }
                      </span>
                    }
                  </p>
                </ion-label>
                <div slot="end" class="action-buttons">
                  @if (worker.status === 'not_checked_in') {
                    <ion-button
                      fill="solid"
                      color="dark"
                      size="small"
                      (click)="checkInWorker(worker)"
                      [disabled]="actionLoading() === worker.user.id"
                    >
                      @if (actionLoading() === worker.user.id) {
                        <ion-spinner name="crescent"></ion-spinner>
                      } @else {
                        <ion-icon name="log-in-outline" slot="icon-only"></ion-icon>
                      }
                    </ion-button>
                  } @else if (worker.status === 'checked_in') {
                    <ion-button
                      fill="solid"
                      color="danger"
                      size="small"
                      (click)="checkOutWorker(worker)"
                      [disabled]="actionLoading() === worker.user.id"
                    >
                      @if (actionLoading() === worker.user.id) {
                        <ion-spinner name="crescent"></ion-spinner>
                      } @else {
                        <ion-icon name="log-out-outline" slot="icon-only"></ion-icon>
                      }
                    </ion-button>
                  } @else {
                    <ion-icon name="checkmark-circle" color="medium"></ion-icon>
                  }
                </div>
              </ion-item>
            }
          </ion-list>
        }
      }
    </ion-content>
  `,
  styles: [`

    ion-content{--background: whitesmoke;}
    ion-card{
      border: 1px solid;
      font-size: 0.5rem !important;
      border: 3px solid #000000;
      box-shadow: -1px 2px 2px 6px #000000;
    }
      .stats-card{
        border: 1px solid;
      }

      .stats-label {
        display: block;
        font-size: 0.65rem !important;
        color: var(--ion-color-medium);
      }
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 200px;
    }

    .worker-item {
      --padding-top: 12px;
      --padding-bottom: 12px;

      ion-avatar {
        width: 48px;
        height: 48px;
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
          font-size: 24px;
          color: var(--ion-color-medium);
        }
      }

      h2 {
        font-weight: 600;
        margin-bottom: 4px;
        font-size: 1rem;
      }

      p {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
      }

      .time-info {
        font-size: 0.8rem;
        color: var(--ion-color-medium);
      }

      .action-buttons {
        display: flex;
        gap: 8px;

        ion-button {
          --padding-start: 12px;
          --padding-end: 12px;
        }
      }
    }
  `],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon,
    IonList, IonItem, IonLabel, IonAvatar, IonSpinner, IonRefresher, IonRefresherContent, IonText
  ],
})
export class ManageWorkersPage implements OnInit {
  siteId!: number;
  workers = signal<WorkerAttendanceStatus[]>([]);
  summary = signal({ total_workers: 0, checked_in: 0, checked_out: 0, not_checked_in: 0 });
  loading = signal(false);
  actionLoading = signal<number | null>(null);

  constructor(
    private route: ActivatedRoute,
    private attendanceService: AttendanceService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ logInOutline, logOutOutline, personOutline, peopleOutline, checkmarkCircle, closeCircle });
  }

  ngOnInit() {
    this.siteId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    
    this.attendanceService.getTodayAttendance(this.siteId).subscribe({
      next: (response) => {
        this.workers.set(response.workers);
        this.summary.set(response.summary);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  async checkInWorker(worker: WorkerAttendanceStatus) {
    const alert = await this.alertController.create({
      header: 'Check In Worker',
      message: `Check in ${worker.user.name}?`,
      inputs: [
        {
          name: 'notes',
          type: 'textarea',
          placeholder: 'Add notes (optional)',
        },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Check In',
          handler: (data) => this.performCheckIn(worker, data.notes),
        },
      ],
    });
    await alert.present();
  }

  private performCheckIn(worker: WorkerAttendanceStatus, notes?: string) {
    this.actionLoading.set(worker.user.id);

    this.attendanceService.checkInWorker(this.siteId, worker.user.id, { notes }).subscribe({
      next: () => {
        this.actionLoading.set(null);
        this.showToast(`${worker.user.name} checked in`);
        this.loadData();
      },
      error: (err) => {
        this.actionLoading.set(null);
        this.showToast(err.error?.message || 'Failed to check in worker', 'danger');
      },
    });
  }

  async checkOutWorker(worker: WorkerAttendanceStatus) {
    if (!worker.attendance) return;

    const alert = await this.alertController.create({
      header: 'Check Out Worker',
      message: `Check out ${worker.user.name}?`,
      inputs: [
        {
          name: 'notes',
          type: 'textarea',
          placeholder: 'Add notes (optional)',
        },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Check Out',
          handler: (data) => this.performCheckOut(worker, data.notes),
        },
      ],
    });
    await alert.present();
  }

  private performCheckOut(worker: WorkerAttendanceStatus, notes?: string) {
    if (!worker.attendance) return;

    this.actionLoading.set(worker.user.id);

    this.attendanceService.checkOutWorker(worker.attendance.id, { notes }).subscribe({
      next: () => {
        this.actionLoading.set(null);
        this.showToast(`${worker.user.name} checked out`);
        this.loadData();
      },
      error: (err) => {
        this.actionLoading.set(null);
        this.showToast(err.error?.message || 'Failed to check out worker', 'danger');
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
