import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ModalController } from '@ionic/angular';
import { Action } from 'src/app/_models/action';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import { ModalTraitementComponent } from '../modal-traitement/modal-traitement.component';

@Component({
  selector: 'app-list-pa',
  templateUrl: './list-pa.component.html',
  styleUrls: ['./list-pa.component.scss'],
})
export class ListPaComponent implements OnInit {

  actions: Action[] = [];
  currentUser!: User;
  activePAId: number | null = null;
  isLoading: boolean = false;

  constructor(
    private router: Router, 
    private operationService: ProcessService, 
    private alertController: AlertController,
    private modalController: ModalController,
    private activatedRoute: ActivatedRoute, 
    private authService: AuthenticationService
  ) { }

  ngOnInit(): void {
    this.refreshActions();
    this.currentUser = this.authService.getUser(); 
    console.log("user connecté", this.currentUser);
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
      case 'en-attente': return 'En attente';
      case 'en-cours': return 'En cours';
      case 'valide': return 'Validé';
      case 'termine': return 'Terminé';
      default: return status;
    }
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'en-attente': return 'warning';
      case 'en-cours': return 'primary';
      case 'valide': return 'success';
      case 'termine': return 'medium';
      default: return 'medium';
    }
  }

  getActions(): void {
  this.operationService.getAction().subscribe(
    (res: any) => {
      if (res && res.data) {
        this.actions = res.data.sort((a: any, b: any) => {
          const dateA = new Date(a.date_creation).getTime();
          const dateB = new Date(b.date_creation).getTime();
          return dateB - dateA;
        });

        console.log('Actions triées (du plus récent au plus ancien) :', this.actions);
      } else {
        console.warn('Aucune donnée reçue depuis le backend.');
      }
    },
    error => {
      console.error('Erreur lors de la récupération des Actions :', error);
    }
  );
}

downloadFile(file: any): void {
  const byteCharacters = atob(file.contenuBase64);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: file.typeMime });

  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = file.nom;
  link.click();

  window.URL.revokeObjectURL(link.href);
}




  goBack() {
    this.router.navigateByUrl(`/process`);
  }

  goPa() {
    this.router.navigateByUrl(`/add-pa`);
  }

  async onDeleteProcess(idAction: number) {
    const alert = await this.alertController.create({
      header: 'Supprimer l\'action ?',
      message: 'Cette action sera définitivement supprimée.',
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Supprimer',
          cssClass: 'danger',
          handler: () => {
            this.isLoading = true;
            this.operationService.deleteAction(idAction).subscribe({
              next: () => {
                this.showSuccessPopup('Action supprimée avec succès !');
                this.refreshActions();
              },
              error: (err) => {
                console.error(err);
                this.showErrorPopup('Erreur lors de la suppression');
                this.isLoading = false;
              },
            });
          }
        }
      ]
    });

    await alert.present();
  }

  async onValidateAction(id: number) {
    const alert = await this.alertController.create({
      header: 'Valider l\'action',
      subHeader: 'Définir les dates de traitement',
      inputs: [
        {
          name: 'dateDebut',
          type: 'date',
          placeholder: 'Date de début',
          min: new Date().toISOString().split('T')[0],
          value: new Date().toISOString().split('T')[0]
        },
        {
          name: 'dateFin',
          type: 'date',
          placeholder: 'Date de fin',
          min: new Date().toISOString().split('T')[0],
          value: this.getDefaultEndDate()
        }
      ],
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
        },
        {
          text: 'Valider',
          handler: (data) => {
            if (data.dateDebut && data.dateFin) {
              const dateDebutObj = new Date(data.dateDebut);
              const dateFinObj = new Date(data.dateFin);
              
              if (dateDebutObj > dateFinObj) {
                this.showErrorPopup('La date de fin doit être après la date de début');
                return false;
              }
              
              this.isLoading = true;
              this.operationService.getValiderAction(id.toString(), data.dateDebut, data.dateFin).subscribe({
                next: () => {
                  this.showSuccessPopup('Action validée avec succès !');
                  this.refreshActions();
                },
                error: (err) => {
                  console.error(err);
                  this.showErrorPopup('Erreur lors de la validation: ' + (err.error?.message || err.message));
                  this.isLoading = false;
                },
              });
              
              return true;
            } else {
              this.showErrorPopup('Veuillez saisir les deux dates');
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  private getDefaultEndDate(): string {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().split('T')[0];
  }

async onTraiterAction(id: number) {
  const modal = await this.modalController.create({
    component: ModalTraitementComponent,
    cssClass: 'no-background-modal',
    backdropDismiss: true,
    showBackdrop: false
  });

  await modal.present();

  const { data } = await modal.onWillDismiss();
  
  if (data) {
    this.processTraitement(id, data.commentaire, data.fichiers);
  }
}
  private processTraitement(id: number, commentaire: string, fichiers: File[]) {
    this.isLoading = true;
    this.operationService.getTraiterAction(id.toString(), commentaire, fichiers).subscribe({
      next: () => {
        this.showSuccessPopup('Action traitée avec succès !');
        this.refreshActions();
      },
      error: (err) => {
        console.error('Erreur traitement:', err);
        this.showErrorPopup('Erreur lors du traitement: ' + (err.error?.message || err.message));
        this.isLoading = false;
      },
    });
  }

  async showErrorPopup(message: string) {
    const alert = await this.alertController.create({
      header: 'Erreur',
      message: message,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async showSuccessPopup(message: string) {
    const alert = await this.alertController.create({
      header: 'Succès',
      message: message,
      buttons: ['OK'],
    });
    await alert.present();
  }

  refreshActions() {
  this.isLoading = true;
  const processId = this.activatedRoute.snapshot.params['processId'];

  this.operationService.getOneProcessAction(processId).subscribe(
    (data: any) => {
      this.isLoading = false;

      if (data.data && data.data.length > 0) {
        this.actions = data.data.sort((a: any, b: any) => {
          const dateA = new Date(a.date_creation).getTime();
          const dateB = new Date(b.date_creation).getTime();
          return dateB - dateA;
        });

        console.log('Actions Correctives triées par date (plus récentes d\'abord) :', this.actions);
      } else {
        console.warn('Aucune action corrective trouvée pour ce process.');
        this.actions = [];
      }
    },
    (err) => {
      this.isLoading = false;
      console.error('Erreur lors de la récupération des actions correctives', err);
      this.actions = [];
    }
  );
}


  formatDate(dateString: string): string {
    if (!dateString) return 'Non définie';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

 
}