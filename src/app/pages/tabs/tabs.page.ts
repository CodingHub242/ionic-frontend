import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { businessOutline, personOutline, homeOutline, notificationsOutline, gridOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  template: `
    <div class="tabs-container">
      <ion-tabs class="glass-tabs">
        <ion-tab-bar slot="bottom" class="glass-tab-bar">
          <ion-tab-button tab="sites" class="glass-tab-button">
            <ion-icon name="business-outline"></ion-icon>
            <ion-label>Sites</ion-label>
          </ion-tab-button>

          <ion-tab-button tab="profile" class="glass-tab-button">
            <ion-icon name="person-outline"></ion-icon>
            <ion-label>Profile</ion-label>
          </ion-tab-button>
        </ion-tab-bar>
      </ion-tabs>
    </div>
  `,
  styles: [`
    .tabs-container {
      width: 100%;
      height: 100%;
      position: relative;
      background: #000000;
    }

    .glass-tabs {
      width: 100%;
      height: 100%;
    }

    .glass-tab-bar {
      --background: rgba(255, 255, 255, 0.08);
      --border: none;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 24px 24px 0 0;
      padding-top: 8px;
      padding-bottom: 8px;
      height: 70px;
      box-shadow: 0 -4px 30px rgba(0, 0, 0, 0.1);
    }

    .glass-tab-button {
      --color: rgba(255, 255, 255, 0.5);
      --color-selected: #f5a623;
      --background: transparent;
      --background-selected: rgba(245, 166, 35, 0.15);
      --border-radius: 16px;
      flex-direction: column;
      padding: 8px 16px;
      height: 80px;
      transition: all 0.3s ease;
      --ripple-color: transparent;

      ion-icon {
        font-size: 24px;
        transition: all 0.3s ease;
      }

      ion-label {
        --color: rgba(255, 255, 255, 0.5);
        --color-selected: #f5a623;
        font-size: 11px;
        font-weight: 500;
        margin-top: 2px;
      }

      &:hover {
        --background: rgba(255, 255, 255, 0.05);
      }

      &[tab-selected] {
        --background: rgba(245, 166, 35, 0.15);
        
        ion-icon {
          filter: drop-shadow(0 0 8px rgba(245, 166, 35, 0.6));
          transform: scale(1.1);
        }

        ion-label {
          font-weight: 600;
        }
      }
    }

    /* Mobile responsive */
    @media (max-width: 480px) {
      .glass-tab-bar {
        padding-top: 6px;
        padding-bottom: 6px;
        height: 60px;
        border-radius: 20px 20px 0 0;
      }

      .glass-tab-button {
        padding: 6px 12px;
        height: 80px;

        ion-icon {
          font-size: 22px;
        }

        ion-label {
          font-size: 10px;
        }
      }
    }
  `],
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  constructor() {
    addIcons({ businessOutline, personOutline, homeOutline, notificationsOutline, gridOutline });
  }
}
