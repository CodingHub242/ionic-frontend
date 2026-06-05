import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonButton, IonIcon, IonSpinner, IonRefresher, IonRefresherContent,
  IonFab, IonFabButton, IonSegment, IonSegmentButton, IonChip, IonLabel,
  ActionSheetController, ToastController, AlertController, ModalController
} from '@ionic/angular/standalone';
import { PhotoViewerModal } from './photo-viewer-modal';
import { addIcons } from 'ionicons';
import { addOutline, cameraOutline, imageOutline, filterOutline, trashOutline, createOutline } from 'ionicons/icons';
import { PhotoService, PHOTO_CATEGORIES } from '@app/core/services/photo.service';
import { ProgressPhoto } from '@app/core/models';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';

@Component({
  selector: 'app-photos',
  template: `
    <ion-header class="page-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/tabs/sites/' + siteId"></ion-back-button>
        </ion-buttons>
        <ion-title>Progress Photos</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="doRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <!-- Category Filter -->
      <div class="category-filter">
        <ion-chip
          [color]="selectedCategory === '' ? 'primary' : 'medium'"
          (click)="filterByCategory('')"
        >
          <ion-label>All</ion-label>
        </ion-chip>
        @for (cat of categories | keyvalue; track cat.key) {
          <ion-chip
            [color]="selectedCategory === cat.key ? 'primary' : 'medium'"
            (click)="filterByCategory(cat.key)"
          >
            <ion-label>{{ cat.value }}</ion-label>
          </ion-chip>
        }
      </div>

      @if (loading()) {
        <div class="loading-container">
          <ion-spinner name="crescent"></ion-spinner>
        </div>
      } @else if (photos().length === 0) {
        <div class="empty-state">
          <ion-icon name="image-outline"></ion-icon>
          <h3>No Photos Yet</h3>
          <p>Start documenting progress by taking photos.</p>
        </div>
       } @else {
         <div class="photo-grid">
           @for (photo of photos(); track photo.id) {
             <div class="photo-item" (click)="viewPhoto(photo)">
               <img [src]="'http://construct_back.test' + photo.thumbnail_url || photo.url" [alt]="photo.caption || 'Progress photo'">
               @if (photo.category) {
                 <span class="category-tag">{{ categories[photo.category] }}</span>
               }
               <div class="photo-date">{{ formatDate(photo.date) }}</div>
             </div>
           }
         </div>
       }

      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button (click)="showPhotoOptions()">
          <ion-icon name="camera-outline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  `,
  styles: [`
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 200px;
    }

    .category-filter {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      padding: 8px 12px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;

      ion-chip {
        --background: var(--ion-color-light);
        flex-shrink: 0;
      }
    }

     .photo-grid {
       display: grid;
       grid-template-columns: repeat(3, 1fr);
       gap: 2px;
       padding: 2px;

       .photo-item {
         aspect-ratio: 1;
         position: relative;
         overflow: hidden;
         cursor: pointer;

         img {
           width: 100%;
           height: 100%;
           object-fit: cover;
         }

         .category-tag {
           position: absolute;
           bottom: 4px;
           left: 4px;
           background: rgba(0, 0, 0, 0.7);
           color: white;
           font-size: 0.6rem;
           padding: 2px 6px;
           border-radius: 4px;
         }

         .photo-date {
           position: absolute;
           bottom: 4px;
           right: 4px;
           background: rgba(0, 0, 0, 0.7);
           color: white;
           font-size: 0.6rem;
           padding: 2px 6px;
           border-radius: 4px;
         }
       }
     }
  `],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonButton, IonIcon, IonSpinner, IonRefresher, IonRefresherContent,
    IonFab, IonFabButton, IonSegment, IonSegmentButton, IonChip, IonLabel
  ],
})
export class PhotosPage implements OnInit {
  siteId!: number;
  photos = signal<ProgressPhoto[]>([]);
  loading = signal(false);
  uploading = signal(false);
  selectedCategory = '';
  categories = PHOTO_CATEGORIES;

  constructor(
    private route: ActivatedRoute,
    private photoService: PhotoService,
    private actionSheetController: ActionSheetController,
    private toastController: ToastController,
    private alertController: AlertController,
    private modalController: ModalController
  ) {
    addIcons({ addOutline, cameraOutline, imageOutline, filterOutline, trashOutline, createOutline });
  }

  ngOnInit() {
    this.siteId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadPhotos();
  }

  loadPhotos() {
    this.loading.set(true);
    const params: any = {};
    if (this.selectedCategory) {
      params.category = this.selectedCategory;
    }

    this.photoService.getSitePhotos(this.siteId, params).subscribe({
      next: (response) => {
        this.photos.set(response.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  filterByCategory(category: string) {
    this.selectedCategory = category;
    this.loadPhotos();
  }

  async showPhotoOptions() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Add Photo',
      buttons: [
        {
          text: 'Take Photo',
          icon: 'camera-outline',
          handler: () => this.takePhoto(CameraSource.Camera),
        },
        {
          text: 'Choose from Gallery',
          icon: 'image-outline',
          handler: () => this.takePhoto(CameraSource.Photos),
        },
        {
          text: 'Cancel',
          role: 'cancel',
        },
      ],
    });
    await actionSheet.present();
  }

  async takePhoto(source: CameraSource) {
    try {
      const image = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source,
      });

      if (image.base64String) {
        await this.uploadPhoto(image.base64String);
      }
    } catch (e) {
      console.error('Camera error:', e);
    }
  }

  async uploadPhoto(base64: string) {
    // Get location
    let latitude: number | undefined;
    let longitude: number | undefined;
    try {
      const pos = await Geolocation.getCurrentPosition();
      latitude = pos.coords.latitude;
      longitude = pos.coords.longitude;
    } catch (e) {
      // Location not available
    }

    // Show category selection
    const alert = await this.alertController.create({
      header: 'Photo Details',
      inputs: [
        {
          name: 'caption',
          type: 'text',
          placeholder: 'Caption (optional)',
        },
        {
          name: 'category',
          type: 'text',
          placeholder: 'Category: general, foundation, electrical, etc.',
        },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Upload',
          handler: (data) => this.performUpload(base64, data.caption, data.category || 'general', latitude, longitude),
        },
      ],
    });
    await alert.present();
  }

  private async performUpload(base64: string, caption: string, category: string, lat?: number, lng?: number) {
    this.uploading.set(true);

    // Convert base64 to blob
    const byteString = atob(base64);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: 'image/jpeg' });

    const formData = new FormData();
    formData.append('photo', blob, 'photo.jpg');
    if (caption) formData.append('caption', caption);
    formData.append('category', category);
    if (lat) formData.append('latitude', lat.toString());
    if (lng) formData.append('longitude', lng.toString());

    this.photoService.uploadPhoto(this.siteId, formData).subscribe({
      next: () => {
        this.uploading.set(false);
        this.showToast('Photo uploaded!');
        this.loadPhotos();
      },
      error: (err) => {
        this.uploading.set(false);
        this.showToast(err.error?.message || 'Upload failed', 'danger');
      },
    });
  }

   async viewPhoto(photo: ProgressPhoto) {
      const modal = await this.modalController.create({
        component: PhotoViewerModal,
        componentProps: {
          photo: photo
        }
      });
      await modal.present();
    }

  doRefresh(event: any) {
    this.loadPhotos();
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

      formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
      }
    }
