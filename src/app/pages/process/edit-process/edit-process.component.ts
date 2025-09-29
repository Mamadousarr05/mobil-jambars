import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Equipe } from 'src/app/_models/equipe';
import { Process } from 'src/app/_models/process';
import { Site } from 'src/app/_models/site';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import { SiteService } from 'src/app/services/site.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-edit-process',
  templateUrl: './edit-process.component.html',
  styleUrls: ['./edit-process.component.scss'],
})
export class EditProcessComponent  implements OnInit {

  public currentProcess: Process = {} as Process;
  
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


  constructor(private router: Router, private activatedRoute: ActivatedRoute, private operationService:ProcessService, private authService:AuthenticationService, private siteService: SiteService,private alertController: AlertController, ) { }

  ngOnInit(): void {
  const id = this.activatedRoute.snapshot.params['id'];

  this.operationService.getOneProcess(id).subscribe({
    next: (res: any) => {
      this.currentProcess = res.data ? res.data : res;

      if (this.currentProcess) {
        // 1. Mapper le site
        if (this.currentProcess.site) {
          this.selectedSites = [this.currentProcess.site]; // car API renvoie un seul site
        }

        // 2. Mapper le type_id (si besoin pour un select)
        if (this.currentProcess.type) {
          console.log('Type déjà défini :', this.currentProcess.type);
        }

        // 3. Mapper le porteur (depuis la première tâche)
        if (this.currentProcess.taches && this.currentProcess.taches.length > 0) {
          const porteur = this.currentProcess.taches[0].porteur;
          if (porteur) {
            this.selectedUserEmail = porteur.email;
            this.selectedUser = porteur;
            this.selectedUserDisplay = `${porteur.prenom} ${porteur.nom}`;
          }
        }

        console.log("Process pré-rempli :", {
          site: this.selectedSites,
          type: this.currentProcess.type,
          porteur: this.selectedUserEmail
        });
      }
    },
    error: err => {
      console.error('Erreur lors de la récupération du Process', err);
    }
  });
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

  this.siteSearchText = '';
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


 async UpdateProcess(): Promise<void> {
  const user = this.authService.getUser();
  if (!user || !user.email) {
    console.error('Aucun utilisateur connecté ou email introuvable');
    return;
  }

  if (this.selectedSites.length === 0) {
    console.error('Veuillez sélectionner au moins un site');
    return;
  }

  console.log('Formulaire soumis :', this.currentProcess);

  const siteIds = this.selectedSites.map(site => site.idSite);

  const alert = await this.alertController.create({
    header: '⚠️ Soumettre une opération ?',
    message: "Êtes-vous sûr de vouloir soumettre cette opération ? Vous ne pourrez plus le modifier par la suite.",
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { 
        text: 'Oui, soumettre',
        handler: () => {
          const payload = {
            debut: this.currentProcess.debut,
            fin: this.currentProcess.fin,
            description: this.currentProcess.description,
            id_site: siteIds,
          //  type_id: this.currentProcess.type_id,
            demandeur_email: user.email,
            priorite: Number(this.currentProcess.priorite) || 0, 
           // periodicite: this.currentProcess.periodicite,
            porteur_email: this.selectedUserEmail,
          };

          console.log('Payload avant soumission :', payload);

          if (this.currentProcess.id) {
            this.operationService.updateProcess(this.currentProcess.id, payload)
              .subscribe({
                next: res => {
                  console.log('Réponse du serveur :', res);
                  this.showSuccessPopup();
                },
                error: err => console.error('Erreur lors de la modification du process :', err)
              });
          } else {
            console.error("Impossible de mettre à jour : l'ID du process est manquant !");
          }
        }
      }
    ]
  });

  await alert.present();
}

async showSuccessPopup() {
  const alert = await this.alertController.create({
    header: 'Opération Modifiée',
    message: '✅ Cette opération a été modifiée avec succès.',
    buttons: ['OK']
  });
  await alert.present();
  alert.onDidDismiss().then(() => {
    this.router.navigateByUrl('/process'); // ✅ route absolue
  });
}


  goBack() {
    this.router.navigateByUrl(`/process`);
  }

}
