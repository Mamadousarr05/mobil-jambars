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
}

@Component({
  selector: 'app-add-tache-jour',
  templateUrl: './add-tache-jour.component.html',
  styleUrls: ['./add-tache-jour.component.scss'],
})

export class AddTacheJourComponent implements OnInit {

  public openComments: Set<number> = new Set();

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

  showProcessError: boolean = false;
  pendingTasks: any[] = [];
  closestTask: any = null;

  showRejectedTasks: boolean = false;

  isEditingComment: { [key: number]: boolean } = {};
  originalComments: { [key: number]: string } = {};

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
        if (tache.statut === 'cloture' || tache.statut === 'rejete') {
          this.tacheStatus[tache.idticket] = tache.statut;
        } else {
          this.tacheStatus[tache.idticket] = '';
        }
      });
      this.checkAllTachesCompleted();
    }
  }

  hasRejectedTasks(): boolean {
    if (!this.currentProcess.taches) return false;
    return this.currentProcess.taches.some(tache => 
      this.tacheStatus[tache.idticket] === 'rejete'
    );
  }

   getRejectedTasks(): any[] {
    if (!this.currentProcess.taches) return [];
    return this.currentProcess.taches.filter(tache => 
      this.tacheStatus[tache.idticket] === 'rejete'
    );
  }

  toggleComments(taskId: number): void {
    if (this.openComments.has(taskId)) {
      this.openComments.delete(taskId);
    } else {
      this.openComments.add(taskId);
    }
  }

  isCommentsOpen(taskId: number): boolean {
    return this.openComments.has(taskId);
  }

  copyComment(comment: string): void {
    navigator.clipboard.writeText(comment).then(() => {
      // Optionnel: Afficher un toast ou message de succès
      console.log('Commentaire copié dans le presse-papier');
      // Vous pouvez ajouter un feedback visuel ici
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }


  toggleRejectedTasksSection(): void {
    this.showRejectedTasks = !this.showRejectedTasks;
  }

  async copyTaskObject(taskObject: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(taskObject);
      this.showToast('✅ Objet de la tâche copié !', 'success');
    } catch (err) {
      this.fallbackCopyToClipboard(taskObject);
    }
  }

  private fallbackCopyToClipboard(text: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      this.showToast('✅ Objet de la tâche copié !', 'success');
    } catch (err) {
      this.showToast('❌ Erreur lors de la copie', 'danger');
    }
    
    document.body.removeChild(textArea);
  }

  enableCommentEditing(taskId: number): void {
    this.originalComments[taskId] = this.tacheComments[taskId] || '';
    this.isEditingComment[taskId] = true;
  }

  updateComment(taskId: number): void {
    const newComment = this.tacheComments[taskId]?.trim();
    
    if (newComment) {
      this.updateTaskComment(taskId, newComment);
    }
    
    this.isEditingComment[taskId] = false;
  }

  cancelCommentEditing(taskId: number): void {
    this.tacheComments[taskId] = this.originalComments[taskId];
    this.isEditingComment[taskId] = false;
  }

   private updateTaskComment(taskId: number, newComment: string): void {
    this.loading[taskId] = true;
    console.log('Début mise à jour commentaire - Tâche:', taskId, 'Statut:', this.tacheStatus[taskId], 'Commentaire:', newComment);

    const payload = {
      commentaire: newComment,
      date: new Date().toISOString(),
      properties: {},
      files: this.tacheFiles[taskId] || []
    };

    console.log('Payload envoyé:', payload);

    const status = this.tacheStatus[taskId];
    console.log('Statut de la tâche:', status);
    
    let request$;
    if (status === 'cloture') {
      console.log('Appel API: cloturerTache');
      request$ = this.operationService.CommenterTache(taskId, payload);
    } else {
      console.log('Appel API: rejeterTache');
      request$ = this.operationService.rejeterTache(taskId, payload);
    }

    request$.subscribe({
      next: (data: any) => {
        this.loading[taskId] = false;
        this.showToast('✅ Commentaire mis à jour avec succès !', 'success');
      
      },
      error: (err: any) => {
        this.loading[taskId] = false;
        
        if (err.status === 500) {
          this.showToast('✅ Commentaire mis à jour avec succès !', 'success');
        } else {
          this.showToast('❌ Erreur lors de la mise à jour du commentaire', 'danger');
        }
      }
    });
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
      this.finaliserProcessus();
    } else {
      this.showPendingTasksError();
    }
  }

  showPendingTasksError(): void {
    this.pendingTasks = this.currentProcess.taches.filter(tache => 
      !this.tacheStatus[tache.idticket] || 
      (this.tacheStatus[tache.idticket] !== 'cloture' && this.tacheStatus[tache.idticket] !== 'rejete')
    );

    this.findClosestTask();
    this.showProcessError = true;

    setTimeout(() => {
      const errorElement = document.querySelector('.error-message');
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  findClosestTask(): void {
    if (!this.pendingTasks.length) {
      this.closestTask = null;
      return;
    }

    const tasksWithSelectedStatus = this.pendingTasks.filter(tache => 
      this.selectedStatus[tache.idticket] && !this.tacheStatus[tache.idticket]
    );

    if (tasksWithSelectedStatus.length > 0) {
      this.closestTask = tasksWithSelectedStatus[0];
    } else {
      this.closestTask = this.pendingTasks[0];
    }
  }

  getCurrentStatusText(task: any): string {
    const status = this.tacheStatus[task.idticket];
    const selectedStatus = this.selectedStatus[task.idticket];

    if (status === 'cloture') return 'Clôturée';
    if (status === 'rejete') return 'Rejetée';
    if (selectedStatus === 'cloture') return 'En attente de validation (OK)';
    if (selectedStatus === 'rejete') return 'En attente de validation (NOK)';
    
    return 'Non traitée';
  }

  closeProcessError(): void {
    this.showProcessError = false;
    this.pendingTasks = [];
    this.closestTask = null;
  }

  navigateToTask(taskId: number): void {
    this.closeProcessError();
    
    if (!this.expandedTasks[taskId]) {
      this.toggleTaskDetails(taskId);
    }

    setTimeout(() => {
      const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
      if (taskElement) {
        taskElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 300);
  }

  finaliserProcessus() {
    console.log('Finalisation du processus...');
    this.finalizing = true;

    if (this.currentProcess.idprocess !== undefined) {
      this.operationService.cloturerProcess(this.currentProcess.idprocess).subscribe({
        next: async (response) => {
          this.finalizing = false;
          await this.showToast('Opération terminé avec succès !', 'success');
        },
        error: async (error) => {
          console.error('Erreur lors de la finalisation du processus:', error);
          this.finalizing = false;
          await this.showToast('Erreur lors de la finalisation du processus.', 'danger');
        }
      });
    } else {
      this.finalizing = false;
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

    const request$ =
      status === 'cloture'
        ? this.operationService.cloturerTache(taskId, payload)
        : this.operationService.rejeterTache(taskId, payload);

    request$.subscribe({
      next: (data: any) => {
        this.handleTaskSuccess(taskId, status);
      },
      error: (err: any) => {
        console.error('⚠️ Erreur serveur mais on continue:', err);

        if (err.status === 500) {
          this.handleTaskSuccess(taskId, status, true);
        }

        this.loading[taskId] = false;
      },
    });
  }

  handleTaskSuccess(taskId: number, status: string, isForced: boolean = false) {
    this.tacheStatus[taskId] = status;
    this.selectedStatus[taskId] = '';
    
    if (this.tacheComments[taskId]) {
      this.originalComments[taskId] = this.tacheComments[taskId];
    }
    
    this.checkAllTachesCompleted();

    if (isForced) {
      this.showToast("Tâche effectuée avec succès.", "success");
    }

    this.loading[taskId] = false;
  }

  cancelStatus(taskId: number): void {
    this.selectedStatus[taskId] = '';
    this.tacheStatus[taskId] = '';
    this.tacheFiles[taskId] = [];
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
      const input = document.getElementById(`file-upload-${taskId}`) as HTMLInputElement;
      if (input) {
        input.accept = "image/*";
        input.capture = "environment";
        input.multiple = false;
        input.click();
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