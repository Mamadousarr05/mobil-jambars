import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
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

  constructor(
    private operationService: ProcessService, 
    private siteService: SiteService, 
    private router: Router, 
    private authService: AuthenticationService
  ) { }

  ngOnInit() {
    this.getOperations();
    this.getEquipes();
  }

  getOperations(): void {
    this.operationService.getTypeOperation().subscribe(
      (res: any) => {
        const allOperations = res.data;
        this.operations = allOperations.filter((operation: any) => {
          const equipe = operation?.equipe;

          if (!equipe) {
            return false;
          }
          const isMember = equipe.membres?.some(
            (member: any) => member.email === this.currentUser?.email
          );
          const isResponsable = equipe.responsable?.email === this.currentUser?.email;

          return isMember || isResponsable;
        });

        console.log('Opérations visibles pour cet utilisateur :', this.operations);
      },
      error => {
        console.error('Erreur lors de la récupération des Opérations :', error);
      }
    );
  }

  getEquipes(): void {
    this.operationService.getEquipe().subscribe(
      (res: any) => {
        this.equipes = res.data;
        console.log('Equipes récupérées :', this.operations);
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

    if (!this.isSiteSelected(site)) {
      this.selectedSites.push(site);
    }

    this.siteSearchText = '';
    this.filteredSites = [];
    
    console.log('Sites sélectionnés:', this.selectedSites);
  }

  isSiteSelected(site: Site): boolean {
    return this.selectedSites.some(s => s.idSite === site.idSite);
  }

  removeSite(index: number): void {
    this.selectedSites.splice(index, 1);
    console.log('Sites sélectionnés après suppression:', this.selectedSites);
  }

  selectUser(user: any): void {
    this.selectedUser = user;
    this.selectedUserEmail = user.email;
    this.filteredUsers = [];

    const input = document.getElementById('user') as HTMLInputElement;
    if (input) {
      input.value = user.prenom + ' ' + user.nom;
    }
    
    console.log('user sélectionné:', user);
  }

  onSubmit(data: any): void {
    const user = this.authService.getUser();
    if (!user || !user.email) {
      console.error('Aucun utilisateur connecté ou email introuvable');
      return;
    }

    if (this.selectedSites.length === 0) {
      console.error('Veuillez sélectionner au moins un site');
      return;
    }

    console.log('Formulaire soumis :', data);
    
   
    const siteIds = this.selectedSites.map(site => site.idSite);
    
    const payload = {
      debut: data.debut,
      fin: data.fin,
      description: data.description,
      id_site: siteIds, 
      type_id: data.type_id,
      demandeur_email: user.email,
      porteur_email: this.selectedUserEmail,
      priorite: parseInt(data.priorite),
      periodicite: data.periodicite
    };

    console.log('Payload avant soumission :', payload); 

    this.operationService.postProcess(`${environment.API_MP}/oto/operations`, payload)
      .subscribe(
        res => {
          console.log('Réponse du serveur :', res); 
          this.router.navigateByUrl("process");
        },
        err => {
          console.error('Erreur lors de la création de l\'agent :', err); 
        }
      );
  }
}