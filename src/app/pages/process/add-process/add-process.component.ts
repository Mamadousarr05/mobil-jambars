import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Equipe } from 'src/app/_models/equipe';
import { Process } from 'src/app/_models/process';
import { Site } from 'src/app/_models/site';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import { SiteService } from 'src/app/services/site.service';
import { environment } from 'src/environments/environment';


interface AutoCompleteCompleteEvent {
  originalEvent: Event;
  query: string;
}

@Component({
  selector: 'app-add-process',
  templateUrl: './add-process.component.html',
  styleUrls: ['./add-process.component.scss'],
})
export class AddProcessComponent implements OnInit {

  filteredSites: Site[] = [];
  filteredUsers: User[] = [];
  selectedSites: Site[] = []; 
  selectedUserEmail: any = null;
  selectedUser: any = null;
  operations: Process[] = [];
  event: any = null;
  equipes: Equipe[] = [];
  currentUser: User | null = this.authService.getUser();
  siteSearchText: string = '';
  selectedUserDisplay: string = '';
  

  constructor(
    private operationService: ProcessService, 
    private siteService: SiteService, 
    private router: Router, 
    private authService: AuthenticationService,
    private toastController: ToastController,
    private alertController: AlertController,
  ) { }

  ngOnInit() {
    this.getOperations();
    this.getEquipes();
  }

    getOperations(): void {
    this.operationService.getTypeOperation().subscribe(
      (res: any) => {
        const allTypes = res.data;
        const filteredTypes = allTypes.filter(
          (type: any) => type.nom === 'MP_Check_Liste_Journalier'
        );

        this.operations = filteredTypes.filter((type: any) => {
          const equipe = type?.equipe;
          if (!equipe) return false;

          const isMember = equipe.membres?.some(
            (member: any) => member.email === this.currentUser?.email
          );
          const isResponsable = equipe.responsable?.email === this.currentUser?.email;

          return isMember || isResponsable;
        });
      },
      (error) => {
      }
    );
  }



  getEquipes(): void {
    this.operationService.getEquipe().subscribe(
      (res: any) => {
        this.equipes = res.data;
        console.log('Equipes récupérées :', this.equipes);
      },
      error => {
        console.error('Erreur lors de la récupération des Equipes :', error);
      }
    );
  }

  filterSiteAuto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const query = input.value;
    this.siteSearchText = query;
    
    if (query && query.length >= 3) {
      this.siteService.autocomplete(query).subscribe({
        next: (apiResponse: any) => {
          this.filteredSites = Array.isArray(apiResponse.data) ? apiResponse.data : [];
        },
        error: (error) => console.error('Erreur lors du filtrage des sites', error),
      });
    } else {
      this.filteredSites = [];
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

  selectSite(site: Site): void {
  this.selectedSites = [site];

  this.siteSearchText = "";
  this.filteredSites = [];

  console.log('Site sélectionné:', this.selectedSites[0]);
}

isSiteSelected(site: Site): boolean {
  return this.selectedSites.length > 0 && this.selectedSites[0].idSite === site.idSite;
}

removeSite(index: number): void {
  this.selectedSites = [];
  console.log('Aucun site sélectionné');
}


  selectUser(user: any): void {
  this.selectedUser = user;

  this.selectedUserEmail = user.email;

  this.selectedUserDisplay = user.prenom + ' ' + user.nom;

  this.filteredUsers = [];

  console.log('user sélectionné:', user);
}

    async onSubmit(data: any, processForm: NgForm) {
      const user = this.authService.getUser();

      if (!user?.email) {
        console.error('Aucun utilisateur connecté ou email introuvable');
        return;
      }

      if (this.selectedSites.length === 0) {
        console.error('Veuillez sélectionner au moins un site');
        return;
      }

      console.log('Formulaire soumis :', data);

      const siteIds = this.selectedSites.map(site => site.idSite);

      const alert = await this.alertController.create({
        header: '⚠️ Soumettre une opération ?',
        message: "Êtes-vous sûr de vouloir soumettre cette opération ?",
        buttons: [
          { text: 'Annuler', role: 'cancel' },
          { 
            text: 'Oui, soumettre',
            handler: () => {
              const payload = {
                debut: new Date(data.debut).toISOString(),
                fin: new Date(data.fin).toISOString(),
                description: data.description,
                id_site: siteIds,
                type_id: parseInt(data.type_id),
                demandeur_email: user.email,
                priorite: parseInt(data.priorite),
                periodicite: data.periodicite,
                porteur_email: this.selectedUserEmail,
                projet_idprojet: 1569
              };

              console.log('Payload envoyé :', payload);

              this.operationService.postProcess(`${environment.API_MP}/oto/operations`, payload)
                .subscribe({
                  next: async (res) => {
                    console.log('Réponse du serveur :', res);
                    await this.showToast('Opération Maintenance créé avec succès !', 'success');
                    this.resetProcessForm(processForm);
                  },
                  error: async (err) => {
                    console.error('Erreur lors de la création :', err);

                    if (err.status === 500) {
                      await this.showToast(
                        '⚠️ Opération Maintenance créé avec succès',
                        'success'
                      );
                      this.resetProcessForm(processForm);
                    } else {
                      await this.showToast(
                        '❌ Une erreur est survenue. Veuillez réessayer.',
                        'danger'
                      );
                    }
                  }
                });

            }
          }
        ]
      });

      await alert.present();
    }

    async showToast(message: string, color: 'success' | 'warning' | 'danger') {
      const toast = await this.toastController.create({
        message,
        duration: 3000,
        position: 'top',
        color
      });
      await toast.present();
    }




    resetProcessForm(processForm: NgForm): void {
      processForm.resetForm();
      this.selectedSites = [];
      this.siteSearchText = '';
      this.filteredSites = [];
      this.selectedUserEmail = '';
      this.selectedUserDisplay = '';
      this.filteredUsers = [];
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

  goBack() {
    this.router.navigateByUrl(`/process`);
  }
}