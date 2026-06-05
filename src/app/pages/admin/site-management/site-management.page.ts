import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonLabel, IonBadge, IonButton, IonIcon, IonSearchbar, IonRefresher,
  IonRefresherContent, IonFab, IonFabButton, IonModal, IonInput,
  IonTextarea, IonButtons, IonSpinner, IonAlert, IonChip
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  addOutline, createOutline, trashOutline, closeOutline,
  checkmarkOutline, locationOutline, peopleOutline
} from 'ionicons/icons';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Site, ApiResponse, User } from '../../../core/models';

@Component({
  selector: 'app-site-management',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonLabel, IonBadge, IonButton, IonIcon, IonSearchbar, IonRefresher,
    IonRefresherContent, IonFab, IonFabButton, IonModal, IonInput,
    IonTextarea, IonButtons, IonSpinner, IonAlert, IonChip
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Site Management</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar 
          [(ngModel)]="searchQuery" 
          (ionInput)="filterSites()"
          placeholder="Search sites..."
        ></ion-searchbar>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="loadSites($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      @if (loading()) {
        <div class="loading-container">
          <ion-spinner name="crescent"></ion-spinner>
          <p>Loading sites...</p>
        </div>
      } @else {
        <ion-list>
          @for (site of filteredSites(); track site.id) {
            <ion-item>
              <ion-label>
                <h2>{{ site.name }}</h2>
                <p>
                  <ion-icon name="location-outline"></ion-icon>
                  {{ site.address || 'No address' }}
                </p>
                <p class="description">{{ site.description || 'No description' }}</p>
                <div class="site-stats">
                  <ion-chip color="primary" outline="true">
                    <ion-icon name="people-outline"></ion-icon>
                    <ion-label>{{ site.workers_count || 0 }} Workers</ion-label>
                  </ion-chip>
                </div>
              </ion-label>
              <ion-badge slot="end" [color]="site.status === 'active' ? 'success' : 'medium'">
                {{ site.status }}
              </ion-badge>
              <ion-button fill="clear" slot="end" (click)="editSite(site)">
                <ion-icon slot="icon-only" name="create-outline"></ion-icon>
              </ion-button>
              <ion-button fill="clear" slot="end" color="danger" (click)="confirmDelete(site)">
                <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
              </ion-button>
            </ion-item>
          } @empty {
            <ion-item>
              <ion-label class="ion-text-center">
                <p>No sites found</p>
              </ion-label>
            </ion-item>
          }
        </ion-list>
      }

      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button (click)="openCreateModal()">
          <ion-icon name="add-outline"></ion-icon>
        </ion-fab-button>
      </ion-fab>

      <!-- Create/Edit Site Modal -->
      <ion-modal [isOpen]="isModalOpen()" (didDismiss)="closeModal()">
        <ng-template>
          <ion-header>
            <ion-toolbar>
              <ion-buttons slot="start">
                <ion-button (click)="closeModal()">
                  <ion-icon slot="icon-only" name="close-outline"></ion-icon>
                </ion-button>
              </ion-buttons>
              <ion-title>{{ editingSite() ? 'Edit Site' : 'Create Site' }}</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="saveSite()" [disabled]="saving()">
                  @if (saving()) {
                    <ion-spinner name="crescent"></ion-spinner>
                  } @else {
                    <ion-icon slot="icon-only" name="checkmark-outline"></ion-icon>
                  }
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>
          <ion-content class="ion-padding">
            <ion-list>
              <ion-item>
                <ion-input 
                  label="Site Name" 
                  labelPlacement="stacked"
                  [(ngModel)]="siteForm.name" 
                  placeholder="Enter site name"
                ></ion-input>
              </ion-item>
              <ion-item>
                <ion-input 
                  label="Address" 
                  labelPlacement="stacked"
                  [(ngModel)]="siteForm.address" 
                  placeholder="Enter full address"
                ></ion-input>
              </ion-item>
              <ion-item>
                <ion-textarea 
                  label="Description" 
                  labelPlacement="stacked"
                  [(ngModel)]="siteForm.description" 
                  placeholder="Enter site description"
                  [rows]="4"
                ></ion-textarea>
              </ion-item>
              <ion-item>
                <ion-input 
                  label="Latitude" 
                  labelPlacement="stacked"
                  type="number"
                  [(ngModel)]="siteForm.latitude" 
                  placeholder="e.g., 40.7128"
                ></ion-input>
              </ion-item>
              <ion-item>
                <ion-input 
                  label="Longitude" 
                  labelPlacement="stacked"
                  type="number"
                  [(ngModel)]="siteForm.longitude" 
                  placeholder="e.g., -74.0060"
                ></ion-input>
              </ion-item>
              <ion-item>
                <ion-input 
                  label="Geofence Radius (meters)" 
                  labelPlacement="stacked"
                  type="number"
                  [(ngModel)]="siteForm.geofence_radius" 
                  placeholder="100"
                ></ion-input>
              </ion-item>
            </ion-list>
          </ion-content>
        </ng-template>
      </ion-modal>

      <!-- Delete Confirmation Alert -->
      <ion-alert
        [isOpen]="showDeleteAlert()"
        header="Delete Site"
        [message]="'Are you sure you want to delete ' + (siteToDelete()?.name || '') + '? This will remove all associated data.'"
        [buttons]="deleteAlertButtons"
        (didDismiss)="showDeleteAlert.set(false)"
      ></ion-alert>
    </ion-content>
  `,
  styles: [`
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 50vh;
      color: var(--ion-color-medium);
    }

    .description {
      margin-top: 4px;
      font-style: italic;
    }

    .site-stats {
      margin-top: 8px;
      display: flex;
      gap: 8px;
    }

    ion-chip {
      height: 24px;
      font-size: 0.75rem;
    }

    ion-badge {
      text-transform: capitalize;
    }
  `]
})
export class SiteManagementPage implements OnInit {
  private http = inject(HttpClient);

  sites = signal<Site[]>([]);
  filteredSites = signal<Site[]>([]);
  loading = signal(true);
  saving = signal(false);
  isModalOpen = signal(false);
  editingSite = signal<Site | null>(null);
  showDeleteAlert = signal(false);
  siteToDelete = signal<Site | null>(null);

  searchQuery = '';

  siteForm = {
    name: '',
    address: '',
    description: '',
    latitude: null as number | null,
    longitude: null as number | null,
    geofence_radius: 100
  };

  deleteAlertButtons = [
    {
      text: 'Cancel',
      role: 'cancel'
    },
    {
      text: 'Delete',
      role: 'destructive',
      handler: () => this.deleteSite()
    }
  ];

  constructor() {
    addIcons({ 
      addOutline, createOutline, trashOutline, closeOutline,
      checkmarkOutline, locationOutline, peopleOutline
    });
  }

  ngOnInit() {
    this.loadSites();
  }

  loadSites(event?: any) {
    this.loading.set(true);
    this.http.get<ApiResponse<Site[]>>(`${environment.apiUrl}/sites`).subscribe({
      next: (response) => {
        this.sites.set(response.data);
        this.filterSites();
        this.loading.set(false);
        event?.target?.complete();
      },
      error: () => {
        this.loading.set(false);
        event?.target?.complete();
      }
    });
  }

  filterSites() {
    let filtered = this.sites();

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(query) || 
        s.address?.toLowerCase().includes(query)
      );
    }

    this.filteredSites.set(filtered);
  }

  openCreateModal() {
    this.editingSite.set(null);
    this.siteForm = {
      name: '',
      address: '',
      description: '',
      latitude: null,
      longitude: null,
      geofence_radius: 100
    };
    this.isModalOpen.set(true);
  }

  editSite(site: Site) {
    this.editingSite.set(site);
    this.siteForm = {
      name: site.name,
      address: site.address || '',
      description: site.description || '',
      latitude: site.latitude,
      longitude: site.longitude,
      geofence_radius: site.geofence_radius || 100
    };
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.editingSite.set(null);
  }

  saveSite() {
    this.saving.set(true);
    const editing = this.editingSite();

    if (editing) {
      this.http.put<ApiResponse<Site>>(`${environment.apiUrl}/sites/${editing.id}`, this.siteForm).subscribe({
        next: () => {
          this.saving.set(false);
          this.closeModal();
          this.loadSites();
        },
        error: () => {
          this.saving.set(false);
        }
      });
    } else {
      this.http.post<ApiResponse<Site>>(`${environment.apiUrl}/sites`, this.siteForm).subscribe({
        next: () => {
          this.saving.set(false);
          this.closeModal();
          this.loadSites();
        },
        error: () => {
          this.saving.set(false);
        }
      });
    }
  }

  confirmDelete(site: Site) {
    this.siteToDelete.set(site);
    this.showDeleteAlert.set(true);
  }

  deleteSite() {
    const site = this.siteToDelete();
    if (!site) return;

    this.http.delete(`${environment.apiUrl}/sites/${site.id}`).subscribe({
      next: () => {
        this.loadSites();
      }
    });
  }
}
