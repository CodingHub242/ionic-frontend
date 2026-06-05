import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon,
  IonList, IonItem, IonLabel, IonSpinner, IonRefresher, IonRefresherContent,
  IonFab, IonFabButton, IonSegment, IonSegmentButton, IonSelect, IonSelectOption,
  IonInput, IonTextarea, ModalController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, constructOutline, cubeOutline, arrowDownOutline, arrowUpOutline, trashOutline } from 'ionicons/icons';
import { MaterialService } from '@app/core/services/material.service';
import { Material, MaterialLog } from '@app/core/models';
import { MaterialAddModal } from './material-add-modal';

@Component({
  selector: 'app-materials',
  template: `
    <ion-header class="page-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/tabs/sites/' + siteId"></ion-back-button>
        </ion-buttons>
        <ion-title>Materials</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment [(ngModel)]="viewMode" (ionChange)="onViewChange()">
          <ion-segment-button value="logs">Activity</ion-segment-button>
          <ion-segment-button value="summary">Summary</ion-segment-button>
        </ion-segment>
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
        @if (viewMode === 'logs') {
          @if (logs().length === 0) {
            <div class="empty-state">
              <ion-icon name="cube-outline"></ion-icon>
              <h3>No Material Logs</h3>
              <p>Start logging materials by tapping the + button.</p>
            </div>
          } @else {
            <ion-list lines="full">
              @for (log of logs(); track log.id) {
                <ion-item>
                  <div class="type-icon" [ngClass]="log.type" slot="start">
                    <ion-icon [name]="log.type === 'received' ? 'arrow-down-outline' : 'arrow-up-outline'"></ion-icon>
                  </div>
                  <ion-label>
                    <h2>{{ log.material?.name }}</h2>
                    <p>
                      <span class="type-badge" [ngClass]="log.type">{{ log.type | titlecase }}</span>
                      {{ log.quantity }} {{ log.material?.unit }}
                      @if (log.notes) {
                        <br><span class="notes">{{ log.notes }}</span>
                      }
                    </p>
                    <p class="meta">{{ log.date | date:'mediumDate' }} by {{ log.user?.name }}</p>
                  </ion-label>
                </ion-item>
              }
            </ion-list>
          }
        } @else {
          @if (summary().length === 0) {
            <div class="empty-state">
              <ion-icon name="construct-outline"></ion-icon>
              <h3>No Materials Yet</h3>
              <p>Materials summary will appear here once logged.</p>
            </div>
          } @else {
            <ion-list lines="full">
              @for (item of summary(); track item.material.id) {
                <ion-item>
                  <ion-label>
                    <h2>{{ item.material.name }}</h2>
                    <div class="summary-details">
                      <span class="detail received">+{{ item.received }} {{ item.material.unit }}</span>
                      <span class="detail used">-{{ item.used }} {{ item.material.unit }}</span>
                      <span class="detail balance" [class.low]="item.balance < 10">
                        Balance: {{ item.balance }} {{ item.material.unit }}
                      </span>
                    </div>
                  </ion-label>
                </ion-item>
              }
            </ion-list>
          }
        }
      }

      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button (click)="openAddModal()">
          <ion-icon name="add-outline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  `,
  styles: [`

    ion-content{--background: whitesmoke;}
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 200px;
    }

    ion-segment {
      --background: rgba(255, 255, 255, 0.1);

      ion-segment-button {
        --color: rgba(255, 255, 255, 0.7);
        --color-checked: white;
        --indicator-color: rgba(255, 255, 255, 0.2);
      }
    }

    .type-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;

      &.received {
        background: rgba(45, 211, 111, 0.15);
        ion-icon { color: var(--ion-color-success); }
      }

      &.used {
        background: rgba(235, 68, 90, 0.15);
        ion-icon { color: var(--ion-color-danger); }
      }

      &.returned {
        background: rgba(255, 196, 9, 0.15);
        ion-icon { color: var(--ion-color-warning); }
      }

      &.wasted {
        background: rgba(146, 148, 156, 0.15);
        ion-icon { color: var(--ion-color-medium); }
      }
    }

    .type-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;
      margin-right: 8px;

      &.received { background: rgba(45, 211, 111, 0.15); color: var(--ion-color-success); }
      &.used { background: rgba(235, 68, 90, 0.15); color: var(--ion-color-danger); }
      &.returned { background: rgba(255, 196, 9, 0.15); color: var(--ion-color-warning-shade); }
      &.wasted { background: rgba(146, 148, 156, 0.15); color: var(--ion-color-medium); }
    }

    .notes {
      font-style: italic;
      color: var(--ion-color-medium);
    }

    .meta {
      font-size: 0.75rem;
      color: var(--ion-color-medium);
    }

    .summary-details {
      display: flex;
      gap: 16px;
      margin-top: 8px;

      .detail {
        font-size: 0.85rem;

        &.received { color: var(--ion-color-success); }
        &.used { color: var(--ion-color-danger); }
        &.balance { font-weight: 600; }
        &.low { color: var(--ion-color-danger); }
      }
    }
  `],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon,
    IonList, IonItem, IonLabel, IonSpinner, IonRefresher, IonRefresherContent,
    IonFab, IonFabButton, IonSegment, IonSegmentButton, IonSelect, IonSelectOption,
    IonInput, IonTextarea
  ],
})
export class MaterialsPage implements OnInit {
  siteId!: number;
  viewMode = 'logs';
  logs = signal<MaterialLog[]>([]);
  summary = signal<any[]>([]);
  materials = signal<Material[]>([]);
  loading = signal(false);

  constructor(
    private route: ActivatedRoute,
    private materialService: MaterialService,
    private modalController: ModalController,
    private toastController: ToastController
  ) {
    addIcons({ addOutline, constructOutline, cubeOutline, arrowDownOutline, arrowUpOutline, trashOutline });
  }

  ngOnInit() {
    this.siteId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    
    this.materialService.getMaterials().subscribe({
      next: (response) => {
        this.materials.set(response.data);
      },
    });

    if (this.viewMode === 'logs') {
      this.materialService.getSiteMaterialLogs(this.siteId).subscribe({
        next: (response) => {
          this.logs.set(response.data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    } else {
      this.materialService.getMaterialSummary(this.siteId).subscribe({
        next: (data) => {
          this.summary.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    }
  }

  onViewChange() {
    this.loadData();
  }

async openAddModal() {
    const modal = await this.modalController.create({
      component: MaterialAddModal,
      componentProps: {
        siteId: this.siteId
      }
    });

    modal.onDidDismiss().then((result) => {
      if (result.data) {
        this.loadData();
      }
    });

    await modal.present();
  }

  doRefresh(event: any) {
    this.loadData();
    setTimeout(() => event.target.complete(), 1000);
  }
}
