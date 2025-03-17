import { Component, OnInit } from '@angular/core';
import { InfiniteScrollCustomEvent, LoadingController } from '@ionic/angular';
import { Ticket } from 'src/app/_models/tache';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { TacheService } from 'src/app/services/tache.service';

@Component({
  selector: 'app-taches',
  templateUrl: './taches.component.html',
  styleUrls: ['./taches.component.scss'],
})
export class TachesComponent implements OnInit {
  taches: Ticket[] = [];
  page: number = 0;
  private isRequestPending: boolean = false;
  size: number = 20;
  totalRecords: number = 0;
  currentPage: number = 0;
  isLoading: boolean = false;
  totalPages: number = 0;
  currentUser: any;
  historique:{role : string, content: string  }[] = [];
  messagesIA: { text: string, sender: 'user' | 'bot' }[] = [];
  constructor(
    private tacheService: TacheService,
    private authService: AuthenticationService,
    private loadingController: LoadingController
  ) {}

  ngOnInit() {
    this.getCurrentUser();
    // Charger les tickets uniquement si aucun appel n'est en cours
    if (!this.isRequestPending) {
      this.loadTickets();
    }
  }

  getCurrentUser() {
    this.currentUser = this.authService.getUser();
  }

  cleanFilters(filters: any): any {
    const cleanedFilters: any = {};
    for (const key in filters) {
      if (filters[key]?.value) {
        // Garde seulement les filtres avec des valeurs non nulles
        cleanedFilters[key] = filters[key];
      }
    }
    return cleanedFilters;
  }

  loadTickets() {
    // Bloquer les requêtes multiples
    if (this.isRequestPending) {
      console.log('Requête déjà en cours. Ignorée.');
      return;
    }
    this.isRequestPending = true; // Bloquer les appels multiples

    // const loading = await this.loadingController.create({
    //   message: 'Loading tickets...',
    //   spinner: 'circles',
    // });
    // await loading.present();

    this.isLoading = true;

    // Préparer les paramètres pour l'API
    let params: any = {};
    let filters: any = {};
    params.filters = JSON.stringify(filters);

    // Appel au service
    // console.log('Chargement des tickets...');
    this.tacheService
      .getTicketByUser(this.currentPage, this.size, this.currentUser.email)
      .subscribe({
        next: (response: any) => {
          // loading.dismiss();
          if (response && response.data) {
            this.taches = response.data.content;
            this.totalPages = response.data.totalPages;
            this.totalRecords = response.data.totalElements;
            this.currentPage = response.data.number;
            // console.log('Tickets chargés :', this.taches);
          }
          this.isLoading = false;
          this.isRequestPending = false;
          
        },
        error: (err) => {
          console.error('Erreur lors du chargement des tickets :', err);
          this.isLoading = false;
          this.isRequestPending = false;
          // loading.dismiss();
        },
      });
  }

  // Gestion de l'infinite scroll
  // onIonInfinite(ev: any) {
  //   if (this.page < this.totalPages && !this.isRequestPending) {
  //     this.page += 1;
  //     this.loadTickets();
  //   }
  //   (ev as InfiniteScrollCustomEvent).target.complete();
  // }
}
