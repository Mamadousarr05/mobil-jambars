import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ModalController, ToastController } from '@ionic/angular';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import { ModalTraitementComponent } from '../modal-traitement/modal-traitement.component';
import { Process } from 'src/app/_models/process';
import { environment } from 'src/environments/environment';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-list-pa',
  templateUrl: './list-pa.component.html',
  styleUrls: ['./list-pa.component.scss'],
})
export class ListPaComponent implements OnInit {

  actions: Process[] = [];
  currentUser!: User;
  activePAId: number | null = null;
  isLoading: boolean = false;
  messages: any[] = [];
  currentPA: Process = {} as Process;
   filteredUsers: User[] = [];
  selectedUserEmail: any = null;
  selectedUser: any = null;
  validatedActions: Set<number> = new Set();

  showPopup = false;
  selectedActionId: number | null = null;
    popupData = {
      objet: '',
      description: '',
      porteur: '',       
      porteurDisplay: '',   
      debut: '',
      finprevue: ''
    };

  constructor(
    private router: Router,
    private operationService: ProcessService,
    private alertController: AlertController,
    private modalController: ModalController,
    private activatedRoute: ActivatedRoute,
    private authService: AuthenticationService,
    private toastController: ToastController,
  ) { }

  ngOnInit(): void {
    this.refreshActions();
    this.currentUser = this.authService.getUser();
    console.log("user connecté", this.currentUser);
  }

  toggleDetails(paId: number): void {
    this.activePAId = this.activePAId === paId ? null : paId;
  }

  selectUser(user: any) {
  this.popupData.porteurDisplay = `${user.prenom} ${user.nom}`;
  this.popupData.porteur = user.email; 
  this.filteredUsers = [];
}

  getStatusText(status: string): string {
    switch (status) {
      case 'en-attente': return 'En attente';
      case 'en-cours': return 'En cours';
      case 'valide': return 'Validé';
      case 'termine': return 'Terminé';
      default: return status;
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'en-attente': return 'warning';
      case 'en-cours': return 'primary';
      case 'valide': return 'success';
      case 'termine': return 'medium';
      default: return 'medium';
    }
  }

  filterUserAuto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const query = input.value;
    
    if (query && query.length >= 3) {
      this.operationService.autocomplete(query).subscribe({
        next: (apiResponse: any) => {
          this.filteredUsers = Array.isArray(apiResponse.data) ? apiResponse.data : [];
        },
        error: (error) => console.error('Erreur lors du filtrage des users', error),
      });
    } else {
      this.filteredUsers = [];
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
          console.log('Actions triées :', this.actions);
        }
      },
      error => console.error('Erreur lors de la récupération des Actions :', error)
    );
  }

  downloadFile(file: any): void {
    const byteCharacters = atob(file.contenuBase64);
    const byteArray = new Uint8Array([...byteCharacters].map(c => c.charCodeAt(0)));
    const blob = new Blob([byteArray], { type: file.typeMime });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = file.nom;
    link.click();
    URL.revokeObjectURL(link.href);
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
        { text: 'Annuler', role: 'cancel', cssClass: 'secondary' },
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

  onValidateAction(idMessage: number) {
    this.selectedActionId = idMessage;
    this.showPopup = true;
  }

  closePopup() {
    this.showPopup = false;
    this.popupData = {
      objet: '',
      description: '',
      porteur: '',         
      porteurDisplay: '',   
      debut: '',
      finprevue: ''
    };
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
        this.showErrorPopup('Erreur lors du traitement : ' + (err.error?.message || err.message));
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



    this.operationService.getOneProcess(processId).subscribe(
      (res: any) => {
        this.isLoading = false;

        this.currentPA = res.data;

        const messageSet = new Map<number, any>();

        if (res.data?.taches?.length) {
          res.data.taches.forEach((tache: any) => {
            tache.process?.messages?.forEach((msg: any) => {
              if (!messageSet.has(msg.idmessage)) {
                messageSet.set(msg.idmessage, {
                  id: msg.idmessage,
                  commentaire: msg.commentaire,
                  date: msg.date,
                  statut: msg.statut,
                  emetteur: msg.emetteur,
                  properties: msg.properties,
                  files: msg.files
                });
              }
            });
          });
        }

        this.messages = Array.from(messageSet.values());
        this.messages.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        console.log('Messages triés :', this.messages);
      },
      (err) => {
        this.isLoading = false;
        console.error('Erreur lors de la récupération des messages', err);
        this.messages = [];
      }
    );
  }

  findUserByEmail(membres: any[], email: string) {
    return membres.find(m => m.email?.toLowerCase() === email?.toLowerCase()) || {
      prenom: '',
      nom: '',
      email
    };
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

    async onSubmit(data: any) {
      const user = this.authService.getUser();

      if (!user || !user.email) {
        console.error('Aucun utilisateur connecté ou email introuvable');
        return;
      }

      const selectedAction = this.messages.find((msg: any) => msg.id === this.selectedActionId);
      const commentairePA = selectedAction ? selectedAction.commentaire : '';

      const alert = await this.alertController.create({
        header: '⚠️ Soumettre un ticket ?',
        message: "Êtes-vous sûr de vouloir soumettre ce ticket ?",
        buttons: [
          { text: 'Annuler', role: 'cancel' },
          { 
            text: 'Oui, soumettre',
            handler: () => {
              const payload = {
                site: { idSite: this.currentPA.site.idSite },
                projet: { idProjet: this.currentPA.projet?.idProjet },
                instance: { idinstance: 247 },
                objet: data.objet,
                description: commentairePA,
                porteur: { email: this.popupData.porteur },
                debut: new Date(data.debut).toISOString(),
                finprevue: new Date(data.finprevue).toISOString()
              };

              this.operationService.postTicket(`${environment.API_MP}/oto/tickets`, payload)
                .subscribe({
                  next: res => {
          
                    this.showToast('Validation réalisée avec succès !', 'success');

                    if (this.selectedActionId) {
                      this.operationService.ValiderMessage(this.selectedActionId).subscribe({
                        next: (resp) => {
                          this.validatedActions.add(this.selectedActionId!);

                          const action = this.messages.find(a => a.id === this.selectedActionId);
                          if (action) {
                            action.statut = 'valide';
                          }

                          this.closePopup();
                        },
                        error: (err) => {
                        }
                      });
                    }
                  },
                  error: err => {
                  }
                });
            }
          }
        ]
      });

      await alert.present();
    }



     async showToast(message: string, color: 'success' | 'danger' | 'warning') {
      const toast = await this.toastController.create({
        message: message,
        duration: 6000,
        color: color,
        position: 'top',
        icon: color === 'success' ? 'checkmark-circle' :
              color === 'danger' ? 'close-circle' :
              'alert-circle'
      });
      await toast.present();
    }



    resetProcessForm(processForm: NgForm): void {
      processForm.resetForm();
    
    }




}
