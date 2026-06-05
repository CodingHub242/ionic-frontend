import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonList, IonItem, IonLabel, IonIcon, IonSpinner, IonButton, IonGrid, IonRow, IonCol
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  locationOutline, calendarOutline, peopleOutline, constructOutline,
  cameraOutline, documentTextOutline, chevronForwardOutline, timeOutline
} from 'ionicons/icons';
import { SiteService } from '@app/core/services/site.service';
import { Site } from '@app/core/models';
import { AuthService } from '@app/core/services/auth.service';

@Component({
  selector: 'app-site-detail',
  template: `
    <ion-header class="page-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/sites"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ site()?.name || 'Loading...' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      @if (loading()) {
        <div class="loading-container">
          <ion-spinner name="crescent"></ion-spinner>
        </div>
      } @else if (site()) {
        <!-- Site Info Card -->
        <ion-card class="topcard">
          <ion-card-header>
            <div class="site-header">
              <div>
                <ion-card-title>{{ site()!.name }}</ion-card-title>
                <ion-card-subtitle>
                  <ion-icon name="location-outline"></ion-icon>
                  {{ site()!.address }}, {{ site()!.city }}
                </ion-card-subtitle>
              </div>
              <span class="status-badge" [ngClass]="site()!.status">{{ site()!.status | titlecase }}</span>
            </div>
          </ion-card-header>
          <ion-card-content>
            @if (site()!.description) {
              <p class="description">{{ site()!.description }}</p>
            }
            <div class="site-meta">
              <div class="meta-item">
                <ion-icon name="calendar-outline"></ion-icon>
                <span>Started {{ site()!.start_date | date:'mediumDate' }}</span>
              </div>
              @if (site()!.expected_end_date) {
                <div class="meta-item">
                  <ion-icon name="time-outline"></ion-icon>
                  <span>Expected {{ site()!.expected_end_date | date:'mediumDate' }}</span>
                </div>
              }
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Quick Stats -->
        <div class="stats-grid">
          <div class="stats-card">
            <span class="stat-value">{{ site()!.today_attendance || 0 }}</span>
            <span class="stat-label">Workers Today</span>
          </div>
          <div class="stats-card">
            <span class="stat-value">{{ site()!.today_photos_count || 0 }}</span>
            <span class="stat-label">Photos Today</span>
          </div>
          <div class="stats-card">
            <span class="stat-value">{{ site()!.today_materials_count || 0 }}</span>
            <span class="stat-label">Material Logs</span>
          </div>
        </div>

        <!-- Navigation Menu -->
        <ion-list lines="full" class="nav-list">
          <ion-item [routerLink]="['/tabs/sites', siteId, 'attendance']" detail>
            <ion-icon name="time-outline" slot="start" color="success"></ion-icon>
            <ion-label>
              <h2>Attendance</h2>
              <p>Check in/out and view attendance</p>
            </ion-label>
          </ion-item>

          @if (authService.canManageAttendance()) {
            <ion-item [routerLink]="['/tabs/sites', siteId, 'manage-workers']" detail>
              <ion-icon name="people-outline" slot="start" color="tertiary"></ion-icon>
              <ion-label>
                <h2>Manage Workers</h2>
                <p>Check in/out workers</p>
              </ion-label>
            </ion-item>
          }

          <ion-item [routerLink]="['/tabs/sites', siteId, 'materials']" detail>
            <ion-icon name="construct-outline" slot="start" color="warning"></ion-icon>
            <ion-label>
              <h2>Materials</h2>
              <p>Log and track material usage</p>
            </ion-label>
          </ion-item>

          <ion-item [routerLink]="['/tabs/sites', siteId, 'photos']" detail>
            <ion-icon name="camera-outline" slot="start" color="secondary"></ion-icon>
            <ion-label>
              <h2>Progress Photos</h2>
              <p>Upload and view site photos</p>
            </ion-label>
          </ion-item>

          @if (authService.canManageAttendance()) {
            <ion-item [routerLink]="['/tabs/sites', siteId, 'reports']" detail>
              <ion-icon name="document-text-outline" slot="start" color="primary"></ion-icon>
              <ion-label>
                <h2>Daily Reports</h2>
                <p>View and generate AI summaries</p>
              </ion-label>
            </ion-item>
          }
        </ion-list>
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

    .topcard {
      border: 3px solid #000000;
      box-shadow: -1px 2px 2px 6px #000000;
    }
      .stats-card{
        border: 1px solid;
      }

    ion-card {
      .site-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;

        ion-card-subtitle {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 4px;

          ion-icon {
            font-size: 14px;
          }
        }
      }

      .description {
        color: var(--ion-color-medium);
        margin: 0 0 16px 0;
        font-size: 0.9rem;
      }

      .site-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;

        .meta-item {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.85rem;
          color: var(--ion-color-medium);

          ion-icon {
            font-size: 16px;
          }
        }
      }
    }

    .nav-list {
      margin-top: 8px;

      ion-item {
        --padding-start: 16px;
        --padding-end: 16px;

        ion-icon[slot="start"] {
          font-size: 24px;
          margin-right: 16px;
        }

        h2 {
          font-weight: 600;
          font-size: 1rem;
        }

        p {
          font-size: 0.85rem;
        }
      }
    }
  `],
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonList, IonItem, IonLabel, IonIcon, IonSpinner, IonButton, IonGrid, IonRow, IonCol
  ],
})
export class SiteDetailPage implements OnInit {
  site = signal<Site | null>(null);
  loading = signal(false);
  siteId!: number;

  constructor(
    private route: ActivatedRoute,
    private siteService: SiteService,
    public authService: AuthService
  ) {
    addIcons({
      locationOutline, calendarOutline, peopleOutline, constructOutline,
      cameraOutline, documentTextOutline, chevronForwardOutline, timeOutline
    });
  }

  ngOnInit() {
    this.siteId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadSite();
  }

  loadSite() {
    this.loading.set(true);
    this.siteService.getSite(this.siteId).subscribe({
      next: (site) => {
        this.site.set(site);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
