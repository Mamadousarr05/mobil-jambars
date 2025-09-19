import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Process } from 'src/app/_models/process';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';

@Component({
  selector: 'app-list-process',
  templateUrl: './list-process.component.html',
  styleUrls: ['./list-process.component.scss'],
})
export class ListProcessComponent  implements OnInit {

  operations: Process[] = [];
  users: User[] = [];
  page: number = 0;

  constructor( private operationService:ProcessService, private authService:AuthenticationService, private router:Router,  private alertController: AlertController) { }

  ngOnInit() {
    this.getProcessByMail();
  }

 
    activeProcessId: number | null = null;

    toggleDetails(processId: number): void {
      this.activeProcessId = this.activeProcessId === processId ? null : processId;
    }

    getProcessByMail(): void {
      const user = this.authService.getUser();
      if (!user || !user.email) {
        console.error('Aucun utilisateur connecté ou email introuvable');
        return;
      }

      const email = user.email; 
      const page = 0;
      const size = 10000;

      this.operationService.getProcessByEmail(email, page, size).subscribe(
        (res: any) => {
          this.operations = res.data.content;
          console.log('Processus récupérés :', this.operations);
        },
        error => {
          console.error('Erreur lors de la récupération des Processus :', error);
        }
      );
    }

    

    


    onViewTask(process: any): void {
    this.router.navigateByUrl(`detail-tache/${process}`);
    }

    onEditTask(process: any): void {
    this.router.navigateByUrl(`taches-operation/${process}`);
    }

    onViewPa(process: any): void {
    this.router.navigateByUrl(`pa/${process}`);
    }

     async onDeleteProcess(idprocess: number) {
      const alert = await this.alertController.create({
      header: '⚠️ Supprimer Une opération ?',
      message: 'Êtes-vous sûr de vouloir supprimer cette opération ? Vous ne pourrez plus la modifier par la suite.',
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
        },
        {
          text: 'Oui, supprimer',
          handler: () => {
            this.operationService.deleteressource(idprocess).subscribe({
              next: () => {
                this.showSuccessPopup();
                this.getProcessByMail();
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
      header: 'Opération supprimée',
      message: '✅ Opération supprimée avec succès !',
      buttons: ['OK'],
    });
    await alert.present();
  }


     search(term: string) {
      term = term.toLowerCase();
      if (!term) {
        this.page = 0;
        this.operations = [];
        this.getProcessByMail();
        return;
      }
      this.operations = this.operations.filter((operation) =>
        operation.description && operation.description.toLowerCase().includes(term)
      );
      }

      actualiserProcess() {
        this.page = 0;
        this.operations = [];
        this.getProcessByMail();
      }

      get ProcessEnCours() {
      return this.operations.filter(i => i.statut === 'en cours');
      }

      get ProcessEnAttente() {
      return this.operations.filter(i => i.statut === 'en attente');
      }

      get ProcessTermine() {
      return this.operations.filter(i => i.statut === 'cloture');
      }

      get ProcessGelee() {
      return this.operations.filter(i => i.statut === 'gelee');
      }

      get ProcessSoldee() {
      return this.operations.filter(i => i.statut === 'soldee');
      }


       goPa() {
          this.router.navigateByUrl(`/pa`);
        }




    
  

  
}



