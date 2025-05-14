import { Injectable } from '@angular/core';
import { SwPush } from '@angular/service-worker';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class PushNotificationService {

  // Clé publique VAPID - À remplacer par votre clé générée
  readonly VAPID_PUBLIC_KEY = 'VOTRE_CLE_PUBLIQUE_VAPID';
  
  // URL de votre serveur de notification
  private serverUrl = 'http://localhost:3000/notifications';

  constructor(
    private swPush: SwPush,
    private http: HttpClient
  ) { }
  // Demander la permission et s'abonner aux notifications
  requestSubscription(): Promise<any> {
    return this.swPush.requestSubscription({
      serverPublicKey: this.VAPID_PUBLIC_KEY
    })
    .then(subscription => {
      // Envoyer l'abonnement à votre serveur
      return this.sendSubscriptionToServer(subscription);
    })
    .catch(err => console.error('Erreur lors de l\'abonnement aux notifications', err));
  }

  // Envoyer l'abonnement au serveur
  private sendSubscriptionToServer(subscription: PushSubscription): Observable<any> {
    return this.http.post(`${this.serverUrl}/subscribe`, subscription);
  }

  // Vérifier si les notifications sont supportées
  isPushNotificationsSupported(): boolean {
    return this.swPush.isEnabled;
  }

  // Écouter les notifications reçues
  getNotifications(): Observable<any> {
    return this.swPush.notificationClicks;
  }

  // Désabonner des notifications
  unsubscribe(): Promise<void> {
    return this.swPush.unsubscribe();
  }
}
