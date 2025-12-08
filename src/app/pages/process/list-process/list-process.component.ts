	  import { Component, OnInit, HostListener } from '@angular/core';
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
export class ListProcessComponent implements OnInit {

  operations: Process[] = [];
  allOperations: Process[] = []; 
  filteredOperations: Process[] = []; // Pour stocker les opérations filtrées
  users: User[] = [];
  
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;
  isLoading = false;
  hasMore = true;
  searchTerm = '';
  isSearching = false;
  showTodayOnly = false; // Nouvelle variable pour le filtre "Aujourd'hui"
  currentUser!: User;

  activeProcessId: number | null = null;

  constructor( 
    private operationService: ProcessService, 
    private authService: AuthenticationService, 
    private router: Router,  
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.loadAllProcesses();
    this.currentUser = this.authService.getUser();
    console.log("user connecté", this.currentUser);
  }

  filterPastAndCurrentProcesses(processes: Process[]): Process[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    
    return processes.filter(process => {
      if (!process.debut) return false;
      
      const processDate = new Date(process.debut);
      processDate.setHours(0, 0, 0, 0); 
      
      return processDate <= today;
    });
  }

  // Nouvelle fonction pour filtrer uniquement les processus d'aujourd'hui
  filterTodayProcesses(processes: Process[]): Process[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return processes.filter(process => {
      if (!process.debut) return false;
      
      const processDate = new Date(process.debut);
      processDate.setHours(0, 0, 0, 0);
      
      return processDate.getTime() === today.getTime();
    });
  }

  sortProcessesByStartDate(processes: Process[]): Process[] {
    return processes.sort((a, b) => {
      const dateA = a.debut ? new Date(a.debut).getTime() : 0;
      const dateB = b.debut ? new Date(b.debut).getTime() : 0;
      
      return dateB - dateA;
    });
  }

  loadAllProcessesForSearch(): Promise<void> {
    const user = this.authService.getUser();
    
    if (!user || !user.email) {
      console.error('Aucun utilisateur connecté ou email introuvable');
      return Promise.resolve();
    }

    const email = user.email;

    return new Promise((resolve) => {
      this.operationService.getProcessByEmail(email, 0, 10000, {}).subscribe(
        (res: any) => {
          if (res.data && res.data.content) {
            this.allOperations = res.data.content;
            this.filteredOperations = this.filterPastAndCurrentProcesses(this.allOperations);
            console.log(`Données chargées pour la recherche: ${this.allOperations.length} processus`);
          }
          resolve();
        },
        error => {
          console.error('Erreur lors du chargement des données pour la recherche :', error);
          resolve();
        }
      );
    });
  }

  loadAllProcesses(append: boolean = false, searchParams: any = {}): void {
    if (this.isLoading || (!append && this.isSearching)) return;

    this.isLoading = true;
    const user = this.authService.getUser();
    
    if (!user || !user.email) {
      console.error('Aucun utilisateur connecté ou email introuvable');
      this.isLoading = false;
      return;
    }

    const email = user.email;

    // Si on recherche avec des paramètres, utiliser la recherche côté serveur
    if (Object.keys(searchParams).length > 0) {
      this.performServerSearch(searchParams, append);
      return;
    }

    // Sinon, charger normalement
    this.operationService.getProcessByEmail(email, this.currentPage, this.pageSize, {}).subscribe(
      (res: any) => {
        this.processLoadedData(res, append);
      },
      error => {
        console.error('Erreur lors de la récupération des Processus :', error);
        this.isLoading = false;
      }
    );
  }

  private processLoadedData(res: any, append: boolean): void {
    if (res.data && res.data.content) {
      let processedData = res.data.content;
      
      // Filtrer pour n'afficher que les processus avec une date
      processedData = processedData.filter((process: Process) => !!process.debut);
      
      // Trier par date
      processedData = this.sortProcessesByStartDate(processedData);

      if (append) {
        this.operations = [...this.operations, ...processedData];
      } else {
        this.operations = processedData;
      }

      // Appliquer le filtre "Aujourd'hui" si activé
      if (this.showTodayOnly) {
        this.applyTodayFilter();
      }

      this.totalElements = res.data.totalElements;
      this.totalPages = res.data.totalPages;
      this.hasMore = !res.data.last;
      
      console.log(`Page ${this.currentPage} chargée. Processus: ${this.operations.length}/${res.data.content.length}`);
    }
    this.isLoading = false;

    if (!append && this.allOperations.length === 0 && !this.isSearching) {
      this.loadAllProcessesForSearch();
    }
  }

  // Nouvelle fonction pour effectuer la recherche côté serveur
  private performServerSearch(searchParams: any, append: boolean = false): void {
    const user = this.authService.getUser();
    
    if (!user || !user.email) {
      this.isLoading = false;
      return;
    }

    const email = user.email;
    
    // Préparer les paramètres de recherche
    const params = {
      search: searchParams.searchTerm || '',
      page: append ? this.currentPage : 0,
      size: this.pageSize
    };

    console.log('🔍 Recherche côté serveur avec params:', params);

    this.operationService.getProcessByEmail(email, params.page, params.size, params).subscribe(
      (res: any) => {
        this.processSearchResults(res, append);
      },
      error => {
        console.error('Erreur lors de la recherche côté serveur :', error);
        this.isLoading = false;
      }
    );
  }

  private processSearchResults(res: any, append: boolean): void {
    if (res.data && res.data.content) {
      let processedData = res.data.content;
      
      // Filtrer pour n'afficher que les processus avec une date
      processedData = processedData.filter((process: Process) => !!process.debut);
      
      // Trier par date
      processedData = this.sortProcessesByStartDate(processedData);

      if (append) {
        this.operations = [...this.operations, ...processedData];
      } else {
        this.operations = processedData;
      }

      this.totalElements = res.data.totalElements;
      this.totalPages = res.data.totalPages;
      this.hasMore = !res.data.last;
      
      console.log(`Résultats de recherche: ${this.operations.length} processus trouvés`);
    }
    this.isLoading = false;
  }

  // Modifier la fonction search pour utiliser les params
  search(term: string) {
    this.searchTerm = term.trim().toLowerCase();

    if (!this.searchTerm) {
      this.isSearching = false;
      this.resetPagination();
      this.loadAllProcesses();
      return;
    }

    this.isSearching = true;
    this.isLoading = true;

    // Réinitialiser la pagination pour la recherche
    if (!this.isSearching) {
      this.currentPage = 0;
      this.operations = [];
    }

    // Effectuer la recherche côté serveur avec les params
    const searchParams = {
      searchTerm: this.searchTerm
    };

    this.loadAllProcesses(false, searchParams);
  }

  // Nouvelle fonction pour basculer le filtre "Aujourd'hui"
  toggleTodayFilter(): void {
    this.showTodayOnly = !this.showTodayOnly;
    
    if (this.showTodayOnly) {
      this.applyTodayFilter();
    } else {
      // Réinitialiser à tous les processus
      this.resetToAllProcesses();
    }
  }

  // Appliquer le filtre "Aujourd'hui"
  applyTodayFilter(): void {
    if (this.operations.length > 0) {
      this.operations = this.filterTodayProcesses(this.operations);
      this.totalElements = this.operations.length;
      this.hasMore = false; // Désactiver le chargement infini pendant le filtre
    }
  }

  // Réinitialiser à tous les processus
  resetToAllProcesses(): void {
    // Recharger les données sans filtre
    this.resetPagination();
    this.loadAllProcesses();
  }

  private filterAllProcesses(processes: Process[]): Process[] {
    return processes.filter(process => !!process.debut);
  }

  private formatDateForSearch(date: any): string {
    if (!date) return '';
    
    try {
      const dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) return '';
      
      return dateObj.toLocaleDateString('fr-FR');
    } catch (error) {
      return String(date).toLowerCase();
    }
  }

  resetPagination(): void {
    this.currentPage = 0;
    this.operations = [];
    this.hasMore = true;
    this.isSearching = false;
  }

  loadMore(): void {
    if (!this.isSearching && this.hasMore && !this.isLoading) {
      this.currentPage++;
      this.loadAllProcesses(true);
    } else if (this.isSearching && this.hasMore && !this.isLoading) {
      // Pour la recherche, continuer avec les mêmes paramètres
      this.currentPage++;
      const searchParams = {
        searchTerm: this.searchTerm
      };
      this.loadAllProcesses(true, searchParams);
    }
  }

  @HostListener('window:scroll', ['$event'])
  onScroll(event: any): void {
    if (this.isSearching) return;
    
    const threshold = 100;
    const position = window.scrollY + window.innerHeight;
    const height = document.documentElement.scrollHeight;

    if (position > height - threshold && this.hasMore && !this.isLoading) {
      this.loadMore();
    }
  }

  onContainerScroll(event: any): void {
    const threshold = 100;
    const container = event.target;
    const position = container.scrollTop + container.offsetHeight;
    const height = container.scrollHeight;

    if (position > height - threshold && this.hasMore && !this.isLoading) {
      this.loadMore();
    }
  }

  actualiserProcess() {
    this.allOperations = [];
    this.showTodayOnly = false;
    this.resetPagination();
    this.loadAllProcesses();
  }

  toggleDetails(processId: number): void {
    this.activeProcessId = this.activeProcessId === processId ? null : processId;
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
                this.allOperations = [];
                this.showTodayOnly = false;
                this.resetPagination();
                this.loadAllProcesses();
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

  isToday(date: any): boolean {
    if (!date) return false;
    const today = new Date();
    const processDate = new Date(date);
    
    today.setHours(0, 0, 0, 0);
    processDate.setHours(0, 0, 0, 0);
    
    return processDate.getTime() === today.getTime();
  }

  isPastDate(date: any): boolean {
    if (!date) return false;
    const today = new Date();
    const processDate = new Date(date);
    
    today.setHours(0, 0, 0, 0);
    processDate.setHours(0, 0, 0, 0);
    
    return processDate < today;
  }

  isFutureDate(date: any): boolean {
    if (!date) return false;
    const today = new Date();
    const processDate = new Date(date);
    
    today.setHours(0, 0, 0, 0);
    processDate.setHours(0, 0, 0, 0);
    
    return processDate > today;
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

  // Nouvelle propriété calculée pour les processus d'aujourd'hui
  get ProcessToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return this.operations.filter(process => {
      if (!process.debut) return false;
      const processDate = new Date(process.debut);
      processDate.setHours(0, 0, 0, 0);
      return processDate.getTime() === today.getTime();
    });
  }

  goPa() {
    this.router.navigateByUrl(`/pa`);
  }

  get isActiveSearch(): boolean {
    return this.isSearching && this.searchTerm.length > 0;
  }
}