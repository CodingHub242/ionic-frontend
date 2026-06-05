import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonLabel, IonBadge, IonButton, IonIcon, IonSearchbar, IonSegment,
  IonSegmentButton, IonRefresher, IonRefresherContent, IonFab,
  IonFabButton, IonModal, IonInput, IonSelect, IonSelectOption,
  IonButtons, IonAvatar, IonSpinner, IonAlert
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  personAddOutline, createOutline, trashOutline, 
  shieldCheckmarkOutline, briefcaseOutline, hammerOutline,
  closeOutline, checkmarkOutline
} from 'ionicons/icons';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { User, UserRole, ApiResponse, Site } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonLabel, IonBadge, IonButton, IonIcon, IonSearchbar, IonSegment,
    IonSegmentButton, IonRefresher, IonRefresherContent, IonFab,
    IonFabButton, IonModal, IonInput, IonSelect, IonSelectOption,
    IonButtons, IonAvatar, IonSpinner, IonAlert
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>User Management</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar 
          [(ngModel)]="searchQuery" 
          (ionInput)="filterUsers()"
          placeholder="Search users..."
        ></ion-searchbar>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment [(ngModel)]="selectedRole" (ionChange)="filterUsers()">
          <ion-segment-button value="all">
            <ion-label>All</ion-label>
          </ion-segment-button>
          <ion-segment-button value="admin">
            <ion-label>Admins</ion-label>
          </ion-segment-button>
          <ion-segment-button value="manager">
            <ion-label>Managers</ion-label>
          </ion-segment-button>
          <ion-segment-button value="worker">
            <ion-label>Workers</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="loadUsers($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      @if (loading()) {
        <div class="loading-container">
          <ion-spinner name="crescent"></ion-spinner>
          <p>Loading users...</p>
        </div>
      } @else {
        <ion-list>
          @for (user of filteredUsers(); track user.id) {
            <ion-item>
              <ion-avatar slot="start">
                <div class="avatar-placeholder" [style.background-color]="getAvatarColor(user.name)">
                  {{ user.name.charAt(0).toUpperCase() }}
                </div>
              </ion-avatar>
              <ion-label>
                <h2>{{ user.name }}</h2>
                <p>{{ user.email }}</p>
                <p class="sites-info">
                  @if (user.sites && user.sites.length > 0) {
                    Sites: {{ user.sites.length }}
                  } @else {
                    No sites assigned
                  }
                </p>
              </ion-label>
              <ion-badge slot="end" [color]="getRoleBadgeColor(user.role)">
                {{ user.role }}
              </ion-badge>
              <ion-button fill="clear" slot="end" (click)="editUser(user)">
                <ion-icon slot="icon-only" name="create-outline"></ion-icon>
              </ion-button>
              <ion-button fill="clear" slot="end" color="danger" (click)="confirmDelete(user)">
                <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
              </ion-button>
            </ion-item>
          } @empty {
            <ion-item>
              <ion-label class="ion-text-center">
                <p>No users found</p>
              </ion-label>
            </ion-item>
          }
        </ion-list>
      }

      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button (click)="openCreateModal()">
          <ion-icon name="person-add-outline"></ion-icon>
        </ion-fab-button>
      </ion-fab>

      <!-- Create/Edit User Modal -->
      <ion-modal [isOpen]="isModalOpen()" (didDismiss)="closeModal()">
        <ng-template>
          <ion-header>
            <ion-toolbar>
              <ion-buttons slot="start">
                <ion-button (click)="closeModal()">
                  <ion-icon slot="icon-only" name="close-outline"></ion-icon>
                </ion-button>
              </ion-buttons>
              <ion-title>{{ editingUser() ? 'Edit User' : 'Create User' }}</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="saveUser()" [disabled]="saving()">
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
                  label="Full Name" 
                  labelPlacement="stacked"
                  [(ngModel)]="userForm.name" 
                  placeholder="Enter full name"
                ></ion-input>
              </ion-item>
              <ion-item>
                <ion-input 
                  label="Email" 
                  labelPlacement="stacked"
                  type="email"
                  [(ngModel)]="userForm.email" 
                  placeholder="Enter email"
                ></ion-input>
              </ion-item>
              @if (!editingUser()) {
                <ion-item>
                  <ion-input 
                    label="Password" 
                    labelPlacement="stacked"
                    type="password"
                    [(ngModel)]="userForm.password" 
                    placeholder="Enter password"
                  ></ion-input>
                </ion-item>
              }
              <ion-item>
                <ion-select 
                  label="Role" 
                  labelPlacement="stacked"
                  [(ngModel)]="userForm.role"
                  interface="action-sheet"
                >
                  <ion-select-option value="admin">Admin</ion-select-option>
                  <ion-select-option value="manager">Manager</ion-select-option>
                  <ion-select-option value="worker">Worker</ion-select-option>
                </ion-select>
              </ion-item>
              <ion-item>
                <ion-select 
                  label="Assigned Sites" 
                  labelPlacement="stacked"
                  [(ngModel)]="userForm.site_ids"
                  [multiple]="true"
                  interface="alert"
                >
                  @for (site of sites(); track site.id) {
                    <ion-select-option [value]="site.id">{{ site.name }}</ion-select-option>
                  }
                </ion-select>
              </ion-item>
            </ion-list>
          </ion-content>
        </ng-template>
      </ion-modal>

      <!-- Delete Confirmation Alert -->
      <ion-alert
        [isOpen]="showDeleteAlert()"
        header="Delete User"
        [message]="'Are you sure you want to delete ' + (userToDelete()?.name || '') + '?'"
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

    .avatar-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 1.2rem;
      border-radius: 50%;
    }

    .sites-info {
      font-size: 0.75rem;
      color: var(--ion-color-medium);
    }

    ion-badge {
      text-transform: capitalize;
    }
  `]
})
export class UserManagementPage implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  users = signal<User[]>([]);
  filteredUsers = signal<User[]>([]);
  sites = signal<Site[]>([]);
  loading = signal(true);
  saving = signal(false);
  isModalOpen = signal(false);
  editingUser = signal<User | null>(null);
  showDeleteAlert = signal(false);
  userToDelete = signal<User | null>(null);

  searchQuery = '';
  selectedRole = 'all';

  userForm = {
    name: '',
    email: '',
    password: '',
    role: 'worker' as UserRole,
    site_ids: [] as number[]
  };

  deleteAlertButtons = [
    {
      text: 'Cancel',
      role: 'cancel'
    },
    {
      text: 'Delete',
      role: 'destructive',
      handler: () => this.deleteUser()
    }
  ];

  constructor() {
    addIcons({ 
      personAddOutline, createOutline, trashOutline,
      shieldCheckmarkOutline, briefcaseOutline, hammerOutline,
      closeOutline, checkmarkOutline
    });
  }

  ngOnInit() {
    this.loadUsers();
    this.loadSites();
  }

  loadUsers(event?: any) {
    this.loading.set(true);
    this.http.get<ApiResponse<User[]>>(`${environment.apiUrl}/users`).subscribe({
      next: (response) => {
        this.users.set(response.data);
        this.filterUsers();
        this.loading.set(false);
        event?.target?.complete();
      },
      error: () => {
        this.loading.set(false);
        event?.target?.complete();
      }
    });
  }

  loadSites() {
    this.http.get<ApiResponse<Site[]>>(`${environment.apiUrl}/sites`).subscribe({
      next: (response) => {
        this.sites.set(response.data);
      }
    });
  }

  filterUsers() {
    let filtered = this.users();

    if (this.selectedRole !== 'all') {
      filtered = filtered.filter(u => u.role === this.selectedRole);
    }

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(u => 
        u.name.toLowerCase().includes(query) || 
        u.email.toLowerCase().includes(query)
      );
    }

    this.filteredUsers.set(filtered);
  }

  getRoleBadgeColor(role: UserRole): string {
    switch (role) {
      case 'admin': return 'danger';
      case 'manager': return 'warning';
      case 'worker': return 'primary';
      default: return 'medium';
    }
  }

  getAvatarColor(name: string): string {
    const colors = ['#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#EC4899'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }

  openCreateModal() {
    this.editingUser.set(null);
    this.userForm = {
      name: '',
      email: '',
      password: '',
      role: 'worker',
      site_ids: []
    };
    this.isModalOpen.set(true);
  }

  editUser(user: User) {
    this.editingUser.set(user);
    this.userForm = {
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      site_ids: user.sites?.map(s => s.id) || []
    };
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.editingUser.set(null);
  }

  saveUser() {
    this.saving.set(true);
    const editing = this.editingUser();

    if (editing) {
      // Update existing user
      this.http.put<ApiResponse<User>>(`${environment.apiUrl}/users/${editing.id}`, this.userForm).subscribe({
        next: () => {
          this.saving.set(false);
          this.closeModal();
          this.loadUsers();
        },
        error: () => {
          this.saving.set(false);
        }
      });
    } else {
      // Create new user
      this.http.post<ApiResponse<User>>(`${environment.apiUrl}/users`, this.userForm).subscribe({
        next: () => {
          this.saving.set(false);
          this.closeModal();
          this.loadUsers();
        },
        error: () => {
          this.saving.set(false);
        }
      });
    }
  }

  confirmDelete(user: User) {
    this.userToDelete.set(user);
    this.showDeleteAlert.set(true);
  }

  deleteUser() {
    const user = this.userToDelete();
    if (!user) return;

    this.http.delete(`${environment.apiUrl}/users/${user.id}`).subscribe({
      next: () => {
        this.loadUsers();
      }
    });
  }
}
