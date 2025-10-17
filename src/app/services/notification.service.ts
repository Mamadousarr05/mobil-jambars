// src/app/core/services/notification.service.ts
import { Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private toastCtrl: ToastController) {}

  async show(message: string, color: 'success'|'warning'|'danger'|'medium'='danger') {
    const t = await this.toastCtrl.create({
      message,
      duration: 3500,
      position: 'top',
      color,
      buttons: [{ text: 'OK', role: 'cancel' }]
    });
    await t.present();
  }
}
