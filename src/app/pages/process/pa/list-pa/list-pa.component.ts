import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Action } from 'src/app/_models/action';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';

@Component({
  selector: 'app-list-pa',
  templateUrl: './list-pa.component.html',
  styleUrls: ['./list-pa.component.scss'],
})
export class ListPaComponent  implements OnInit {

  actions: Action[] = [];
  currentUser!: User;

  constructor(private router:Router, private operationService: ProcessService, private alertController: AlertController, private activatedRoute:ActivatedRoute, private authService:AuthenticationService) { }

   activePAId: number | null = null;
   

    ngOnInit(): void {
      setTimeout(() => {
        const paItems = document.querySelectorAll('.pa-item');
        paItems.forEach((item, index) => {
          (item as HTMLElement).style.animationDelay = `${0.1 * index}s`;
        });
      }, 100);
       
      this.refreshActions();

      this.currentUser = this.authService.getUser(); 

      console.log("user connecté", this.currentUser)
      
    }

  toggleDetails(paId: number): void {
    if (this.activePAId === paId) {
      this.activePAId = null;
    } else {
      this.activePAId = paId;
    }
  }


  getStatusText(status: string): string {
    switch(status) {
      case 'en-attente': return 'en attente';
      case 'en-cours': return 'en cours';
      case 'valide': return 'Validé';
      case 'termine': return 'Terminé';
      default: return 'Inconnu';
    }
  }

  getActions(): void {
    this.operationService.getAction().subscribe(
      (res: any) => {
        this.actions = res.data;
        console.log('Actions récupérées :', this.actions);
      },
      error => {
        console.error('Erreur lors de la récupération des Actions :', error);
      }
    );
  }

  goBack() {
     this.router.navigateByUrl(`/process`);
  }

  goPa() {
     this.router.navigateByUrl(`/add-pa`);
  }

   async onDeleteProcess(idAction: number) {
      const alert = await this.alertController.create({
      header: '⚠️ Supprimer Une action corrective ?',
      message: 'Êtes-vous sûr de vouloir supprimer cette action corrective ? Vous ne pourrez plus la modifier par la suite.',
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
        },
        {
          text: 'Oui, supprimer',
          handler: () => {
            this.operationService.deleteAction(idAction).subscribe({
              next: () => {
                this.showSuccessPopup();
                this.refreshActions();
              },
              error: (err) => console.error(err),
            });
          }
        }
      ]
    });

    await alert.present();
  }

   async onValidateAction(id: number) {
      const alert = await this.alertController.create({
      header: '⚠️ Valider Une action corrective ?',
      message: 'Êtes-vous sûr de vouloir valider cette action corrective ? Vous ne pourrez plus la modifier par la suite.',
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
        },
        {
          text: 'Oui, Validé',
          handler: () => {
            this.operationService.getValiderAction(id.toString()).subscribe({
              next: () => {
                this.showSuccessPopups();
                this.refreshActions();
              },
              error: (err) => console.error(err),
            });
          }
        }
      ]
    });

    await alert.present();
  }

  async onTraiterAction(id: number) {
      const alert = await this.alertController.create({
      header: '⚠️ Traiter Une action corrective ?',
      message: 'Êtes-vous sûr de vouloir traiter cette action corrective ? Vous ne pourrez plus la modifier par la suite.',
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
        },
        {
          text: 'Oui, Traité',
          handler: () => {
            this.operationService.getTraiterAction(id.toString()).subscribe({
              next: () => {
                this.showSuccessPopupsTaiter();
                this.refreshActions();
              },
              error: (err) => console.error(err),
            });
          }
        }
      ]
    });

    await alert.present();
  }


  async showSuccessPopup() {
    const alert = await this.alertController.create({
      header: 'Action corrective supprimée',
      message: '✅ Action Corrective supprimée avec succès !',
      buttons: ['OK'],
    });
    await alert.present();
  }

  async showSuccessPopups() {
    const alert = await this.alertController.create({
      header: 'Action corrective Validé',
      message: '✅ Action Corrective Validé avec succès !',
      buttons: ['OK'],
    });
    await alert.present();
  }

  async showSuccessPopupsTaiter() {
    const alert = await this.alertController.create({
      header: 'Action corrective Traité',
      message: '✅ Action Corrective Traité avec succès !',
      buttons: ['OK'],
    });
    await alert.present();
  }

  refreshActions() {
    const processId = this.activatedRoute.snapshot.params['processId'];

    this.operationService.getOneProcessAction(processId).subscribe(
      (data: any) => {
        if (data.data && data.data.length > 0) {
          this.actions = data.data;
          console.log('Actions Correctives récupérées :', this.actions);
        } else {
          console.warn('Aucune action corrective trouvée pour ce process.');
          this.actions = [];
        }
      },
      (err) => {
        console.error('Erreur lors de la récupération des actions correctives', err);
        this.actions = [];
      }
  );
}


}
