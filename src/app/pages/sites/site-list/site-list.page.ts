import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel,
  IonRefresher, IonRefresherContent, IonSearchbar, IonSegment, IonSegmentButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonBadge, IonSpinner, IonIcon, IonText
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { locationOutline, peopleOutline, calendarOutline, chevronForwardOutline, businessOutline } from 'ionicons/icons';
import { SiteService } from '@app/core/services/site.service';
import { Site } from '@app/core/models';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-site-list',
  template: `
    <ion-content class="glass-content">
      <div class="animated-background">
        <div class="gradient-orb orb-1"></div>
        <div class="gradient-orb orb-2"></div>
        <div class="gradient-orb orb-3"></div>
      </div>
      
      <ion-header class="page-header glass-header">
        <ion-toolbar>
          <ion-title>Construction Sites</ion-title>
        </ion-toolbar>
        <ion-toolbar>
          <ion-searchbar
            [(ngModel)]="searchTerm"
            (ionInput)="onSearch()"
            placeholder="Search sites..."
            debounce="300"
            class="glass-searchbar"
          ></ion-searchbar>
        </ion-toolbar>
        <ion-toolbar>
          <ion-segment [(ngModel)]="statusFilter" (ionChange)="loadSites()" class="glass-segment">
            <ion-segment-button value="all">All</ion-segment-button>
            <ion-segment-button value="active">Active</ion-segment-button>
            <ion-segment-button value="on_hold">On Hold</ion-segment-button>
            <ion-segment-button value="completed">Completed</ion-segment-button>
          </ion-segment>
        </ion-toolbar>
      </ion-header>

      <div class="sites-container">
        <ion-refresher slot="fixed" (ionRefresh)="doRefresh($event)">
          <ion-refresher-content></ion-refresher-content>
        </ion-refresher>

        @if (loading()) {
          <div class="loading-container">
            <ion-spinner name="crescent"></ion-spinner>
          </div>
        } @else if (sites().length === 0) {
          <div class="empty-state glass-empty">
            <ion-icon name="business-outline"></ion-icon>
            <h3>No Sites Found</h3>
            <p>You don't have any assigned sites yet.</p>
          </div>
        } @else {
          <ion-list lines="none" class="glass-list">
            @for (site of sites(); track site.id) {
              <ion-card [routerLink]="['/tabs/sites', site.id]" class="glass-card">
                <ion-card-header>
                  <div class="card-header-row">
                    <div class="site-info">
                      <ion-card-title>{{ site.name }}</ion-card-title>
                      <ion-card-subtitle>
                        <ion-icon name="location-outline"></ion-icon>
                        {{ site.city }}{{ site.state ? ', ' + site.state : '' }}
                      </ion-card-subtitle>
                    </div>
                    <span class="status-badge" [ngClass]="site.status">{{ site.status | titlecase }}</span>
                  </div>
                </ion-card-header>
                <ion-card-content>
                  <div class="site-stats">
                    <div class="stat">
                      <ion-icon name="people-outline"></ion-icon>
                      <span>{{ site.today_attendance || 0 }} today</span>
                    </div>
                    <div class="stat">
                      <ion-icon name="calendar-outline"></ion-icon>
                      <span>Started {{ site.start_date | date:'mediumDate' }}</span>
                    </div>
                  </div>
                  <ion-icon name="chevron-forward-outline" class="forward-icon"></ion-icon>
                </ion-card-content>
              </ion-card>
            }
          </ion-list>
        }
      </div>
    </ion-content>
  `,
styles: [`
    /* Glassy Background */
    .glass-content {
      --background: transparent;
      position: relative;
      overflow: hidden;
      min-height: 100vh;
      background: linear-gradient(135deg, #000000 0%, #000000 50%, #000000 100%);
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

    /* Glass Header */
    .glass-header {
      --background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.15);
      position: relative;
      z-index: 1;
    }

    /* Glass Searchbar */
    .glass-searchbar {
      --background: rgba(255, 255, 255, 0.08);
      --color: white;
      --placeholder-color: rgba(255, 255, 255, 0.6);
      --icon-color: rgba(255, 255, 255, 0.6);
      --border-radius: 12px;
      padding: 0;
    }

    /* Glass Segment */
    .glass-segment {
      --background: rgba(255, 255, 255, 0.08);

      ion-segment-button {
        --color: rgba(255, 255, 255, 0.6);
        --color-checked: white;
        --indicator-color: rgba(245, 166, 35, 0.8);
        --indicator-height: 3px;
        font-size: 0.75rem;
      }
    }

    /* Sites Container */
    .sites-container {
      position: relative;
      z-index: 1;
      padding: 8px 12px;
    }

    /* Loading */
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 200px;
    }

    /* Glass Empty State */
    .glass-empty {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-radius: 24px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      margin: 20px;
      
      ion-icon {
        color: rgba(255, 255, 255, 0.6);
      }
      
      h3 {
        color: #ffffff;
      }
      
      p {
        color: rgba(255, 255, 255, 0.7);
      }
    }

    /* Glass List */
    .glass-list {
      background: transparent;
      --ion-item-background: transparent;
    }

    /* Glass Card */
    .glass-card {
      --background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
      margin: 8px 0;
      cursor: pointer;
      transition: transform 0.3s ease, box-shadow 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);
      }

      .card-header-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
      }

      .site-info {
        flex: 1;

        ion-card-title {
          color: #ffffff;
          font-weight: 600;
          font-size: 1.1rem;
        }

        ion-card-subtitle {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 4px;
          color: rgba(255, 255, 255, 0.7);

          ion-icon {
            font-size: 14px;
            color: rgba(255, 255, 255, 0.7);
          }
        }
      }

      ion-card-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 12px;
      }

      .site-stats {
        display: flex;
        gap: 16px;

        .stat {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.7);

          ion-icon {
            font-size: 16px;
            color: rgba(255, 255, 255, 0.6);
          }
        }
      }

      .forward-icon {
        color: rgba(255, 255, 255, 0.6);
        font-size: 20px;
      }
    }

    /* Status Badges */
    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;
      
      &.active {
        background: rgba(45, 211, 111, 0.2);
        color: #2dd36f;
      }
      
      &.on_hold {
        background: rgba(255, 196, 9, 0.2);
        color: #ffc409;
      }
      
      &.completed {
        background: rgba(92, 107, 192, 0.2);
        color: #8c9eff;
      }
    }

    /* Mobile Responsive */
    @media (max-width: 480px) {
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

      .glass-card {
        ion-card-title {
          font-size: 1rem !important;
        }

        .site-stats {
          flex-direction: column;
          gap: 8px;

          .stat {
            font-size: 0.8rem;
          }
        }

        ion-card-content {
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
        }

        .forward-icon {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
        }
      }

      .glass-empty {
        margin: 16px;
        padding: 24px 16px;

        ion-icon {
          font-size: 48px !important;
        }
      }
    }
  `],
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel,
    IonRefresher, IonRefresherContent, IonSearchbar, IonSegment, IonSegmentButton,
    IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonBadge, IonSpinner, IonIcon, IonText,FormsModule,
  ],
})
export class SiteListPage implements OnInit {
  sites = signal<Site[]>([]);
  loading = signal(false);
  searchTerm = '';
  statusFilter = 'all';

  constructor(private siteService: SiteService) {
    addIcons({ locationOutline, peopleOutline, calendarOutline, chevronForwardOutline, businessOutline });
  }

  ngOnInit() {
    this.loadSites();
  }

  loadSites() {
    this.loading.set(true);
    const params: any = {};
    
    if (this.statusFilter !== 'all') {
      params.status = this.statusFilter;
    }
    
    if (this.searchTerm) {
      params.search = this.searchTerm;
    }

    this.siteService.getSites(params).subscribe({
      next: (response) => {
        this.sites.set(response.data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  onSearch() {
    this.loadSites();
  }

  doRefresh(event: any) {
    this.siteService.getSites().subscribe({
      next: (response) => {
        this.sites.set(response.data);
        event.target.complete();
      },
      error: () => {
        event.target.complete();
      },
    });
  }
}
