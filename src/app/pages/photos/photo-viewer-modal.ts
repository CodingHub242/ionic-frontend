import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { ProgressPhoto } from '@app/core/models';
import { PHOTO_CATEGORIES } from '@app/core/services/photo.service';
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-photo-viewer-modal',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Photo Viewer</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()">
            <ion-icon name="close-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="photo-viewer-container">
        <img [src]="getImageUrl()" [alt]="photo?.caption || 'Progress photo'" class="viewer-photo">
@if (photo?.caption) {
          <div class="photo-caption">{{ photo?.caption }}</div>
        }
@if (photo?.date) {
          <div class="photo-date">{{ getFormattedDate() }}</div>
        }
@if (getCategoryLabel()) {
          <div class="photo-category">{{ getCategoryLabel() }}</div>
        }
      </div>
    </ion-content>
  `,
  styles: [`
    .photo-viewer-container {
      text-align: center;
    }
    
    .viewer-photo {
      width: 100%;
      height: auto;
      max-height: 80vh;
      border-radius: 8px;
      box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    }
    
    .photo-caption {
      margin-top: 16px;
      font-size: 1.2rem;
      font-weight: bold;
      color: var(--ion-text-color);
    }
    
    .photo-date {
      margin-top: 8px;
      font-size: 0.9rem;
      color: var(--ion-color-medium);
    }
    
    .photo-category {
      margin-top: 8px;
      padding: 4px 12px;
      background: var(--ion-color-light);
      border-radius: 16px;
      font-size: 0.8rem;
      display: inline-block;
    }
  `],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent
  ]
})
export class PhotoViewerModal {
  photo: ProgressPhoto | null = null;
  categories: any = PHOTO_CATEGORIES;

  constructor(private modalController: ModalController) {}

  getImageUrl(): string {
    if (!this.photo?.url) {
      return '';
    }
    // If URL already starts with http, return as is
    if (this.photo.url.startsWith('http')) {
      return this.photo.url;
    }
    // Otherwise, prepend the base URL
    return 'http://construct_back.test' + this.photo.url;
  }

formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

getCategoryLabel(): string {
    if (!this.photo?.category) {
      return '';
    }
    return this.categories[this.photo.category] || '';
  }

  getFormattedDate(): string {
    if (!this.photo?.date) {
      return '';
    }
    return this.formatDate(this.photo.date);
  }

  dismiss() {
    this.modalController.dismiss();
  }
}
