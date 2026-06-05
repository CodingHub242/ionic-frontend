import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalController, ToastController } from '@ionic/angular/standalone';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
  IonContent, IonList, IonItem, IonLabel, IonSelect, IonSelectOption,
  IonInput, IonTextarea, IonDatetime, IonDatetimeButton, IonModal,
  IonSpinner
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, closeCircle, closeCircleOutline, removeOutline, trashOutline } from 'ionicons/icons';
import { Material, MaterialLog } from '@app/core/models';
import { MaterialService } from '@app/core/services/material.service';

@Component({
  selector: 'app-material-add-modal',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Log Material</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()">
            <ion-icon name="close-circle-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form (ngSubmit)="saveMaterialLog()">
        <ion-list lines="full">
          <ion-item>
            <ion-label position="stacked">Material *</ion-label>
            <ion-select
              [(ngModel)]="formData.material_id"
              name="material"
              interface="popover"
              placeholder="Select material"
              (ionChange)="onMaterialChange()"
              required
            >
              @for (material of materials(); track material.id) {
                <ion-select-option [value]="material.id">
                  {{ material.name }} ({{ material.unit }})
                </ion-select-option>
              }
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Type *</ion-label>
            <ion-select
              [(ngModel)]="formData.type"
              name="type"
              interface="popover"
              placeholder="Select type"
              required
            >
              <ion-select-option value="received">
                <ion-icon name="arrow-down-outline" color="success"></ion-icon>
                Received
              </ion-select-option>
              <ion-select-option value="used">
                <ion-icon name="arrow-up-outline" color="danger"></ion-icon>
                Used
              </ion-select-option>
              <ion-select-option value="returned">
                <ion-icon name="arrow-back-outline" color="warning"></ion-icon>
                Returned
              </ion-select-option>
              <ion-select-option value="wasted">
                <ion-icon name="trash-outline" color="medium"></ion-icon>
                Wasted
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Quantity *</ion-label>
            <ion-input
              [(ngModel)]="formData.quantity"
              name="quantity"
              type="number"
              placeholder="Enter quantity"
              required
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Date *</ion-label>
            <ion-datetime-button datetime="logDate"></ion-datetime-button>
            <ion-modal [keepContentsMounted]="true">
              <ng-template>
                <ion-datetime
                  [(ngModel)]="formData.date"
                  name="date"
                  id="logDate"
                  presentation="date"
                  [preferWheel]="true"
                ></ion-datetime>
              </ng-template>
            </ion-modal>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Supplier</ion-label>
            <ion-input
              [(ngModel)]="formData.supplier"
              name="supplier"
              placeholder="Supplier name"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Invoice Number</ion-label>
            <ion-input
              [(ngModel)]="formData.invoice_number"
              name="invoice_number"
              placeholder="Invoice number"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Notes</ion-label>
            <ion-textarea
              [(ngModel)]="formData.notes"
              name="notes"
              placeholder="Additional notes..."
              [rows]="3"
            ></ion-textarea>
          </ion-item>
        </ion-list>

        <div class="ion-padding">
          <ion-button
            type="submit"
            expand="block"
            color="dark"
            [disabled]="!isValid() || saving()"
          >
            @if (saving()) {
              <ion-spinner name="crescent"></ion-spinner>
            } @else {
              Save Material Log
            }
          </ion-button>
        </div>
      </form>
    </ion-content>
  `,
  styles: [`
    ion-list {
      padding: 0;
    }

    ion-item {
      --padding-start: 0;
      --inner-padding-end: 0;
      margin-bottom: 8px;
    }

    ion-label {
      margin-bottom: 4px;
    }

    ion-button[type="submit"] {
      margin-top: 16px;
    }
  `],
  standalone: true,
imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonTextarea,
    IonDatetime,
    IonDatetimeButton,
    IonModal,
    IonSpinner
  ]
})
export class MaterialAddModal {
  siteId!: number;
  materials = signal<Material[]>([]);
  saving = signal(false);
  selectedMaterial: Material | null = null;

  formData = {
    material_id: null as number | null,
    quantity: null as number | null,
    type: null as 'received' | 'used' | 'returned' | 'wasted' | null,
    date: new Date().toISOString(),
    supplier: '',
    invoice_number: '',
    notes: ''
  };

  constructor(
    private modalController: ModalController,
    private toastController: ToastController,
    private materialService: MaterialService
  ) {
    addIcons({ addOutline, removeOutline, trashOutline,closeCircle,closeCircleOutline });
  }

  initialize(data: { siteId: number }) {
    this.siteId = data.siteId;
    this.loadMaterials();
  }

  loadMaterials() {
    this.materialService.getMaterials().subscribe({
      next: (response) => {
        this.materials.set(response.data);
      }
    });
  }

  onMaterialChange() {
    const material = this.materials().find((m: Material) => m.id === this.formData.material_id);
    this.selectedMaterial = material || null;
  }

  isValid(): boolean {
    return !!(
      this.formData.material_id &&
      this.formData.quantity &&
      this.formData.type &&
      this.formData.date
    );
  }

  async saveMaterialLog() {
    if (!this.isValid()) {
      return;
    }

    this.saving.set(true);

    const logData: Partial<MaterialLog> = {
      site_id: this.siteId,
      material_id: this.formData.material_id!,
      quantity: this.formData.quantity!,
      type: this.formData.type!,
      date: this.formData.date,
      supplier: this.formData.supplier || undefined,
      invoice_number: this.formData.invoice_number || undefined,
      notes: this.formData.notes || undefined
    };

    this.materialService.createMaterialLog(this.siteId, logData).subscribe({
      next: async () => {
        this.saving.set(false);
        await this.modalController.dismiss(true);
      },
      error: async (error) => {
        this.saving.set(false);
        const toast = await this.toastController.create({
          message: error.error?.message || 'Failed to save material log',
          duration: 3000,
          color: 'danger'
        });
        await toast.present();
      }
    });
  }

  dismiss() {
    this.modalController.dismiss();
  }
}
