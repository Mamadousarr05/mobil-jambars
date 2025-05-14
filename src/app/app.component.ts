import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from './services/_auth/authentication.services';
import { Router, NavigationEnd } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { PushNotificationService } from './NUR/nurServices/push-notification.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit {
  deferredPrompt: any;
  showInstallPrompt: boolean = false;
  showMenu = false;
  showUpdatePrompt: boolean = false;
  notificationsSupported = false;

  constructor(
    private authService: AuthenticationService,
    private router: Router,
    private swUpdate: SwUpdate,
    private pushNotificationService: PushNotificationService
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.showMenu = this.authService.isUserLoggedIn() && event.url !== '/login';
      }
    });
  }

  ngOnInit(): void {

    // Détection iOS et affichage de la modale
  const iosInstallModalKey = 'iosInstallModalShown';
  if (this.showIosInstallModal(iosInstallModalKey)) {
    this.showInstallPrompt = true; // Afficher la modale d'installation
  }
    // Détection de l'installation PWA
    window.addEventListener('beforeinstallprompt', (e: any) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallPrompt = true;
    });

    // Gestion des mises à jour de l'application
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates.subscribe(event => {
        if (event.type === 'VERSION_READY') {
          this.showUpdatePrompt = true;
        }
      });
    }
  }
  showIosInstallModal(localStorageKey: string): boolean {
    // Détecter si le périphérique est sous iOS
    const isIos = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      return /iphone|ipad|ipod/.test(userAgent);
    };
  
    // Vérifier si l'application est déjà en mode standalone
    const isInStandaloneMode = () => {
      return (
        "standalone" in (window as any).navigator &&
        (window as any).navigator.standalone
      );
    };
  
    // Montrer la modale uniquement une fois
    const localStorageKeyValue = localStorage.getItem(localStorageKey);
    const iosInstallModalShown = localStorageKeyValue
      ? JSON.parse(localStorageKeyValue)
      : false;
  
    const shouldShowModalResponse =
      isIos() && !isInStandaloneMode() && !iosInstallModalShown;
  
    if (shouldShowModalResponse) {
      localStorage.setItem(localStorageKey, "true");
    }
  
    return shouldShowModalResponse;
  }

  isIosDevice(): boolean {
    const userAgent = window.navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(userAgent);
  }
  
  
  installApp() {
    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      this.deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
        } else {
          console.log('User dismissed the install prompt');
        }
        this.deferredPrompt = null;
        this.showInstallPrompt = false;
      });
    }


      // Vérifier si les notifications sont supportées
      this.notificationsSupported = this.pushNotificationService.isPushNotificationsSupported();
    
      // Écouter les clics sur les notifications
      if (this.notificationsSupported) {
        this.pushNotificationService.getNotifications().subscribe(event => {
          console.log('Notification cliquée :', event);
          // Vous pouvez traiter le clic, par exemple naviguer vers une page
        });
      }
    }
    
    // S'abonner aux notifications
    subscribeToNotifications() {
      if (this.notificationsSupported) {
        this.pushNotificationService.requestSubscription()
          .then(sub => console.log('Abonnement réussi', sub))
          .catch(err => console.error('Erreur d\'abonnement', err));
      }
    }


  closePrompt() {
    this.showInstallPrompt = false;
    this.showUpdatePrompt = false;
  }

  updateApp() {
    // Si une mise à jour est disponible, rechargez l'application
    if (this.swUpdate.isEnabled) {
      this.swUpdate.checkForUpdate().then(() => {
        console.log('Updating app...');
        window.location.reload(); // Recharger la page pour appliquer la mise à jour
      }).catch(err => {
        console.error('Error while updating app:', err);
        this.closePrompt(); // Optionnel, fermer le prompt en cas d'erreur
      });
    }
  }
}
