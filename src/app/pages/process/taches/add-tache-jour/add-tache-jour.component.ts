import { Component, HostListener, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Process } from 'src/app/_models/process';
import { Site } from 'src/app/_models/site';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import { environment } from 'src/environments/environment';


export interface FileInfo {
  name: string;
  data: string; 
  type: string;
 // size?: string;
}

@Component({
  selector: 'app-add-tache-jour',
  templateUrl: './add-tache-jour.component.html',
  styleUrls: ['./add-tache-jour.component.scss'],
})


export class AddTacheJourComponent implements OnInit {

  

  public currentProcess: Process = {} as Process;
  tacheStatus: { [key: number]: string } = {};
  allTachesChecked: boolean = false;
  showCommentModal: boolean = false;
  comment: string = '';
  loading: { [key: number]: boolean } = {};
  finalizing: boolean = false;

  filteredSites: Site[] = [];
  filteredUsers: User[] = [];
  selectedSites: Site[] = []; 
  selectedUserEmail: any = null;
  selectedUser: any = null;
  selectedUserDisplay: string = '';


  constructor( 
    private router:Router, 
    private operationService:ProcessService, 
    private activatedRoute: ActivatedRoute,
    private toastController: ToastController,
    private authService: AuthenticationService,
    private alertController: AlertController,
  ) { }

  ngOnInit() {
    const id = this.activatedRoute.snapshot.params['id'];
    this.operationService.getOneProcess(id).subscribe((data: any) => {
      this.currentProcess = data.data;
      console.log('Processus récupéré :', this.currentProcess);
      this.checkExistingStatuses();
    }, err => {
      console.error('Erreur lors de la récupération du process', err);
    });
  }


  checkExistingStatuses() {
    if (this.currentProcess && this.currentProcess.taches) {
      this.currentProcess.taches.forEach(tache => {
        // Si la tâche a déjà un statut, on l'enregistre
        if (tache.statut === 'cloture' || tache.statut === 'rejete') {
          this.tacheStatus[tache.idticket] = tache.statut;
        } else {
          this.tacheStatus[tache.idticket] = '';
        }
      });
      this.checkAllTachesCompleted();
    }
  }

  goBack() {
    this.router.navigateByUrl(`/process`);
  }

  openCommentModal() {
    this.showCommentModal = true;
  }

  closeCommentModal() {
    this.showCommentModal = false;
  }

  onStatutCloturer(idticket: number) {
    console.log('Tentative de clôture du ticket:', idticket);
    
    const payload = {
      commentaire: "Statut Clôturé",
    }

    this.loading[idticket] = true;
    
    this.operationService.cloturerTache(idticket, payload)
    .subscribe({
      next: (data: any) => {
        console.log('✅ Ticket clôturé avec succès', data);
        this.tacheStatus[idticket] = 'cloture';
        this.checkAllTachesCompleted();
        this.loading[idticket] = false;
      },
      error: (err: any) => {
        console.error('❌ Erreur lors de la clôture:', err);
        this.loading[idticket] = false;
      }
    });
  }

  onStatutRejeter(idticket: number) {
    
    console.log('Tentative de rejet du ticket:', idticket);
    
    const payload = {
      commentaire: "Statut Rejeté",
    }
    this.loading[idticket] = true;
    
    this.operationService.rejeterTache(idticket, payload)
    .subscribe({
      next: (data: any) => {
        //console.log('✅ Ticket rejeté avec succès', data);
        this.tacheStatus[idticket] = 'rejete';
        this.checkAllTachesCompleted();
        this.loading[idticket] = false;
      },
      error: (err: any) => {
        console.error('❌ Erreur lors du rejet:', err);
        this.loading[idticket] = false;
      }
    });
  }

  checkAllTachesCompleted() {
    if (this.currentProcess && this.currentProcess.taches) {
      const completedTaches = Object.values(this.tacheStatus).filter(status => 
        status === 'cloture' || status === 'rejete'
      ).length;
      
      this.allTachesChecked = completedTaches === this.currentProcess.taches.length;
      console.log('Tâches complétées:', completedTaches, '/', this.currentProcess.taches.length);
      console.log('Toutes les tâches sont complétées:', this.allTachesChecked);
    } else {
      this.allTachesChecked = false;
    }
  }

  validerToutesLesTaches() {
    if (this.allTachesChecked) {
      console.log('✅ Validation de toutes les tâches...');
      this.finaliserProcessus();
    } else {
      console.warn('⚠️ Impossible de valider: toutes les tâches ne sont pas complétées');
      //alert('Veuillez compléter toutes les tâches avant de valider.');
    }
  }

  finaliserProcessus() {
    console.log('Finalisation du processus...');
    this.finalizing = true;

    if (this.currentProcess.idprocess !== undefined) {
      this.operationService.cloturerProcess(this.currentProcess.idprocess).subscribe({
        next: async (response) => {
          console.log('Processus terminé avec succès:', response);
          this.finalizing = false;
          await this.showToast('Processus terminé avec succès !', 'success');
        //  this.router.navigateByUrl('/process');
        },
        error: async (error) => {
          console.error('Erreur lors de la finalisation du processus:', error);
          this.finalizing = false;
          await this.showToast('Erreur lors de la finalisation du processus.', 'danger');
        }
      });
    } else {
      this.finalizing = false;
      console.error('ID du processus manquant, impossible de finaliser le processus.');
      this.showToast('ID du processus manquant, impossible de finaliser le processus.', 'warning');
    }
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

  reinitialiserStatuts() {
    if (confirm('Êtes-vous sûr de vouloir réinitialiser tous les statuts ?')) {
      if (this.currentProcess && this.currentProcess.taches) {
        this.currentProcess.taches.forEach(tache => {
          this.tacheStatus[tache.idticket] = '';
        });
        this.allTachesChecked = false;
        console.log('Statuts réinitialisés');
      }
    }
  }

  getStatutText(statut: string): string {
    switch(statut) {
      case 'cloture': return 'OK';
      case 'rejete': return 'NOK';
      default: return 'En attente';
    }
  }

    showCommentField: { [key: number]: boolean } = {};
    rejectionComment: { [key: number]: string } = {};
    pendingStatusChange: { [key: number]: string } = {};

    selectedStatus: { [key: number]: string } = {};

      onStatusChange(taskId: number, event: any): void {
        const status = event.target.value;
        this.selectedStatus[taskId] = status;
        
        if (!this.expandedTasks[taskId]) {
          this.toggleTaskDetails(taskId);
        }
      }

      confirmStatus(taskId: number): void {
        const status = this.selectedStatus[taskId];
        const comment = this.tacheComments[taskId] || '';

        if (status === 'rejete' && (!comment || comment.trim() === '')) {
          alert('Un commentaire est obligatoire pour le rejet de la tâche.');
          return;
        }

        this.loading[taskId] = true;

        const payload = {
         commentaire: comment,
         date: new Date().toISOString(), 
         properties: {}, 
         files: this.tacheFiles[taskId] || []
        };

        console.log("📦 Payload envoyé :", payload);

        console.log("📤 Payload envoyé pour la tâche:", taskId, payload);

        if (status === 'cloture') {
          this.operationService.cloturerTache(taskId, payload).subscribe({
            next: (data: any) => {
              console.log('✅ Ticket clôturé avec succès', data);
              this.tacheStatus[taskId] = 'cloture';
              this.selectedStatus[taskId] = '';
              this.checkAllTachesCompleted();
              this.loading[taskId] = false;
            },
            error: (err: any) => {
              console.error('❌ Erreur lors de la clôture:', err);
              this.loading[taskId] = false;
            }
          });
        } else if (status === 'rejete') {
          this.operationService.rejeterTache(taskId, payload).subscribe({
            next: (data: any) => {
              console.log('✅ Ticket rejeté avec succès', data);
              this.tacheStatus[taskId] = 'rejete';
              this.selectedStatus[taskId] = '';
              this.checkAllTachesCompleted();
              this.loading[taskId] = false;
            },
            error: (err: any) => {
              console.error('❌ Erreur lors du rejet:', err);
              this.loading[taskId] = false;
            }
          });
        }
      }


      cancelStatus(taskId: number): void {
        this.selectedStatus[taskId] = '';
        this.tacheStatus[taskId] = '';
      }



      expandedTasks: { [key: number]: boolean } = {};
      tacheComments: { [key: number]: string } = {};

      toggleTaskDetails(taskId: number): void {
        this.expandedTasks[taskId] = !this.expandedTasks[taskId];
      }

      getStatusClass(status: string): string {
        if (!status) return 'status-pending';
        if (status === 'cloture') return 'status-completed';
        if (status === 'rejete') return 'status-rejected';
        return 'status-pending';
      }

      validateStatus(taskId: number, status: string): void {
        const inputElement = event?.target as HTMLInputElement;
        const inputValue = inputElement?.value?.toUpperCase() || '';
        
        if (status === 'cloture' && inputValue === 'OK') {
          this.onStatutCloturer(taskId);
        } else if (status === 'rejete' && inputValue === 'NOK') {
          this.onStatutRejeter(taskId);
        } else {
          console.log('Valeur incorrecte. Tapez "OK" ou "NOK"');

          inputElement.classList.add('input-error');
          setTimeout(() => {
            inputElement.classList.remove('input-error');
          }, 1000);
        }
        
        if (event && event.type === 'click') {
          const input = (event.target as HTMLElement).parentElement?.querySelector('input');
          if (input) {
            input.value = '';
          }
        }
      }

      tacheFiles: { [key: number]: FileInfo[] } = {};

      onFileSelected(event: Event, taskId: number): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
          Array.from(input.files).forEach(file => {
            const reader = new FileReader();
            reader.onload = () => {
              const base64String = (reader.result as string).split(',')[1]; 
            
              const fileInfo: FileInfo = {
                name: file.name,
                type: file.type,
                data: base64String
              };

              if (!this.tacheFiles[taskId]) {
                this.tacheFiles[taskId] = [];
              }
              this.tacheFiles[taskId].push(fileInfo);
            };
            reader.readAsDataURL(file);
          });
        }
      }




      getFiles(taskId: number): FileInfo[] {
        return this.tacheFiles[taskId] || [];
      }

      hasFiles(taskId: number): boolean {
        return this.tacheFiles[taskId] && this.tacheFiles[taskId].length > 0;
      }

      isImage(file: FileInfo): boolean {
        return file.type.startsWith('image/');
      }

      tacheFilePreviews: { [key: number]: string[] } = {};

      getFilePreview(file: FileInfo, taskId: number, index: number): string {
        if (!this.tacheFilePreviews[taskId]) {
          this.tacheFilePreviews[taskId] = [];
        }
        
        if (!this.tacheFilePreviews[taskId][index]) {
          // For FileInfo, create a data URL from base64
          if (file.type.startsWith('image/')) {
            this.tacheFilePreviews[taskId][index] = `data:${file.type};base64,${file.data}`;
          } else {
            this.tacheFilePreviews[taskId][index] = '';
          }
        }
        
        return this.tacheFilePreviews[taskId][index];
      }

      removeFile(taskId: number, index: number): void {
        if (this.tacheFiles[taskId]) {
          if (this.tacheFilePreviews[taskId] && this.tacheFilePreviews[taskId][index]) {
            URL.revokeObjectURL(this.tacheFilePreviews[taskId][index]);
            this.tacheFilePreviews[taskId].splice(index, 1);
          }
          
          this.tacheFiles[taskId].splice(index, 1);
        }
      }

      formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
      }

      openCamera(taskId: number): void {
          const fileInput = document.getElementById(`file-upload-${taskId}`) as HTMLInputElement;
          if (fileInput) {
            fileInput.setAttribute('capture', 'environment'); 
            fileInput.click();
          }
        }

      triggerFileUpload(idticket: number) {
        const fileInput = document.getElementById(`file-upload-${idticket}`) as HTMLInputElement;
        if (fileInput) {
          fileInput.click();
        }
      }


    action: string = '';
    selectedPorteur: string = '';
    porteurs = [
      { id: '1', nom: 'Mouhamadou Moustapha Sy' },
      { id: '2', nom: 'Fatou Sylla' },
      { id: '3', nom: 'Madiou Ba' }
    ];

   validerAction(): void {
      console.log('Action validée:', this.action, 'Porteur email:', this.selectedUserEmail);
      this.annulerAction();
    }

    annulerAction(): void {
      this.action = '';
      this.selectedUserDisplay = '';
      this.selectedUserEmail = '';
    }

     selectUser(user: any): void {
        this.selectedUser = user;

        this.selectedUserEmail = user.email;

        this.selectedUserDisplay = user.prenom + ' ' + user.nom;

        this.filteredUsers = [];

        console.log('user sélectionné:', user);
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


     async onSubmit(data: any, processForm: NgForm, idprocess: number) {
      const user = this.authService.getUser();

      if (!user || !user.email) {
        console.error('Aucun utilisateur connecté ou email introuvable');
        return;
      }

      console.log('Formulaire soumis :', data);

      const alert = await this.alertController.create({
        header: '⚠️ Soumettre une action corrective ?',
        message: "Êtes-vous sûr de vouloir soumettre cette action corrective ? Vous ne pourrez plus la modifier par la suite.",
        buttons: [
          { text: 'Annuler', role: 'cancel' },
          {
            text: 'Oui, soumettre',
            handler: () => {
              const payload = {
                commentaire: data.action,
                date: new Date().toISOString(),
                files: [],
                emetteur: {
                  prenom: user.prenom || '',
                  nom: user.nom || '',
                  email: user.email
                },
                properties: {
                  actioncorrective: {
                    porteur_action: {
                      prenom: user.prenom || '',
                      nom: user.nom || '',
                      email: user.email
                    },
                    demandeur_action: {
                      prenom: user.prenom || '',
                      nom: user.nom || '',
                      email: user.email
                    },
                    processId: this.currentProcess.idprocess,
                    statut: 'en attente'
                  }
                }
              };


              console.log('Payload avant soumission :', payload);

              this.operationService.CommenterProcessAction(
                `${environment.API_MP}/oto/process/commenter/${idprocess}`,
                payload
              ).subscribe({
                next: res => {
                  console.log('Réponse du serveur :', res);
                  this.showToast('✅ Action corrective envoyée avec succès !', 'success');
                  processForm.resetForm();
                  this.selectedUserEmail = '';
                  this.selectedUserDisplay = '';
                },
                error: async (error) => {
                  console.error('Erreur API :', error);
                  await this.showToast('❌ Erreur lors de l\'envoi de l\'action corrective.', 'danger');
                }
              });
            }
          }
        ]
      });

      await alert.present();
    }


      
      
          async showSuccessPopup() {
            const alert = await this.alertController.create({
              header: 'Opération créée',
              message: '✅ Cette opération a été créée avec succès.',
              buttons: ['OK']
            });
            await alert.present();
            alert.onDidDismiss().then(() => {
              this.router.navigateByUrl('process');
            });
          }


}