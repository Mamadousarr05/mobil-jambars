import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject } from 'rxjs';

export interface AppNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  ambassadorId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications$ = new BehaviorSubject<AppNotification[]>([]);
  
  constructor(private snackBar: MatSnackBar) {}

  getNotifications() {
    return this.notifications$.asObservable();
  }

  addNotification(notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) {
    const newNotification: AppNotification = {
      ...notification,
      id: this.generateId(),
      timestamp: new Date(),
      read: false
    };

    const current = this.notifications$.value;
    this.notifications$.next([newNotification, ...current]);

    // Afficher dans snackbar pour les notifications importantes
    if (notification.type === 'error' || notification.type === 'success') {
      this.showSnackBar(notification.message, notification.type);
    }
  }

  markAsRead(notificationId: string) {
    const current = this.notifications$.value;
    const updated = current.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    this.notifications$.next(updated);
  }

  markAllAsRead() {
    const current = this.notifications$.value;
    const updated = current.map(n => ({ ...n, read: true }));
    this.notifications$.next(updated);
  }

  removeNotification(notificationId: string) {
    const current = this.notifications$.value;
    const filtered = current.filter(n => n.id !== notificationId);
    this.notifications$.next(filtered);
  }

  clearAll() {
    this.notifications$.next([]);
  }

  // Notifications prédéfinies pour l'app QoS Ambassadors
  showInstallationSuccess(clientName: string) {
    this.addNotification({
      type: 'success',
      title: 'Installation réussie',
      message: `Installation 5G terminée avec succès pour ${clientName}`
    });
  }

  showInstallationError(clientName: string, error: string) {
    this.addNotification({
      type: 'error',
      title: 'Erreur d\'installation',
      message: `Échec de l'installation pour ${clientName}: ${error}`
    });
  }

  showDataSyncSuccess() {
    this.addNotification({
      type: 'success',
      title: 'Synchronisation réussie',
      message: 'Les données ont été synchronisées avec succès'
    });
  }

  showExportSuccess(format: string) {
    this.addNotification({
      type: 'success',
      title: 'Export réussi',
      message: `Export ${format} généré avec succès`
    });
  }

  showSmsSuccess(count: number) {
    this.addNotification({
      type: 'success',
      title: 'SMS envoyés',
      message: `${count} SMS ont été envoyés avec succès`
    });
  }

  showConnectionError() {
    this.addNotification({
      type: 'error',
      title: 'Erreur de connexion',
      message: 'Impossible de se connecter au serveur. Veuillez réessayer.'
    });
  }

  showLocationError() {
    this.addNotification({
      type: 'warning',
      title: 'Géolocalisation',
      message: 'Impossible d\'obtenir votre position actuelle'
    });
  }

  private showSnackBar(message: string, type: 'success' | 'error' | 'warning' | 'info') {
    const config = {
      duration: 5000,
      horizontalPosition: 'end' as const,
      verticalPosition: 'top' as const,
      panelClass: [`snackbar-${type}`]
    };

    this.snackBar.open(message, 'Fermer', config);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}