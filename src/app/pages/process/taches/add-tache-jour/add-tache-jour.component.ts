import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Process } from 'src/app/_models/process';
import { ProcessService } from 'src/app/services/process.service';

@Component({
  selector: 'app-add-tache-jour',
  templateUrl: './add-tache-jour.component.html',
  styleUrls: ['./add-tache-jour.component.scss'],
})
export class AddTacheJourComponent implements OnInit {

  public currentProcess: Process = {} as Process;
  tacheStatus: { [key: number]: string } = {}; // Stocke le statut de chaque tâche
  allTachesChecked: boolean = false;
  showCommentModal: boolean = false;
  comment: string = '';
  loading: { [key: number]: boolean } = {}; // Pour gérer le loading par tâche
  finalizing: boolean = false; // Pour gérer le loading de finalisation

  constructor( 
    private router:Router, 
    private operationService:ProcessService, 
    private activatedRoute: ActivatedRoute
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
        next: (response) => {
          console.log('Processus terminé avec succès:', response);
          this.finalizing = false;
          alert('Processus terminé avec succès !');
          this.router.navigateByUrl('/process');
        },
        error: (error) => {
          console.error('Erreur lors de la finalisation du processus:', error);
          this.finalizing = false;
        }
      });
    } else {
      this.finalizing = false;
      alert('ID du processus manquant, impossible de finaliser le processus.');
      console.error('ID du processus manquant, impossible de finaliser le processus.');
    }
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
        
        // Validation pour le rejet
        if (status === 'rejete' && (!comment || comment.trim() === '')) {
          alert('Un commentaire est obligatoire pour le rejet de la tâche.');
          return;
        }
        
        this.loading[taskId] = true;
        
        const payload = {
          commentaire: comment,
        };
        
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

      saveComment(taskId: number): void {
        // Implémentez la sauvegarde du commentaire
        console.log('Commentaire pour la tâche', taskId, ':', this.tacheComments[taskId]);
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

    





}