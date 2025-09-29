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
  users: User[] = [];
  
  currentPage = 0;
  pageSize = 20;
  totalElements = 0;
  totalPages = 0;
  isLoading = false;
  hasMore = true;
  searchTerm = '';
  isSearching = false;

  activeProcessId: number | null = null;

  constructor( 
    private operationService: ProcessService, 
    private authService: AuthenticationService, 
    private router: Router,  
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.loadAllProcesses();
  }

  // Méthode pour filtrer les processus avec date passée ou aujourd'hui
  filterPastAndCurrentProcesses(processes: Process[]): Process[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Réinitialiser l'heure pour comparer seulement les dates
    
    return processes.filter(process => {
      if (!process.debut) return false;
      
      const processDate = new Date(process.debut);
      processDate.setHours(0, 0, 0, 0); // Réinitialiser l'heure pour comparer seulement les dates
      
      return processDate <= today;
    });
  }

  sortProcessesByStartDate(processes: Process[]): Process[] {
    return processes.sort((a, b) => {
      const dateA = a.debut ? new Date(a.debut).getTime() : 0;
      const dateB = b.debut ? new Date(b.debut).getTime() : 0;
      
      return dateB - dateA;
    });
  }

  loadAllProcessesForSearch(): void {
    const user = this.authService.getUser();
    
    if (!user || !user.email) {
      console.error('Aucun utilisateur connecté ou email introuvable');
      return;
    }

    const email = user.email;

    this.operationService.getProcessByEmail(email, 0, 1000).subscribe(
      (res: any) => {
        if (res.data && res.data.content) {
          this.allOperations = res.data.content;
          console.log(`Données chargées pour la recherche: ${this.allOperations.length} processus`);
        }
      },
      error => {
        console.error('Erreur lors du chargement des données pour la recherche :', error);
      }
    );
  }

  loadAllProcesses(append: boolean = false): void {
    if (this.isLoading || (!append && this.isSearching)) return;

    this.isLoading = true;
    const user = this.authService.getUser();
    
    if (!user || !user.email) {
      console.error('Aucun utilisateur connecté ou email introuvable');
      this.isLoading = false;
      return;
    }

    const email = user.email;

    this.operationService.getProcessByEmail(email, this.currentPage, this.pageSize).subscribe(
      (res: any) => {
        if (res.data && res.data.content) {
          let processedData = res.data.content;
          
          // Filtrer pour garder seulement les dates passées et aujourd'hui
          processedData = this.filterPastAndCurrentProcesses(processedData);
          
          // Trier par date de début
          processedData = this.sortProcessesByStartDate(processedData);

          if (append) {
            this.operations = [...this.operations, ...processedData];
          } else {
            this.operations = processedData;
          }

          this.totalElements = res.data.totalElements;
          this.totalPages = res.data.totalPages;
          this.hasMore = !res.data.last;
          
          console.log(`Page ${this.currentPage} chargée. Processus filtrés: ${this.operations.length}/${res.data.content.length}`);
        }
        this.isLoading = false;

        if (!append && this.allOperations.length === 0) {
          this.loadAllProcessesForSearch();
        }
      },
      error => {
        console.error('Erreur lors de la récupération des Processus :', error);
        this.isLoading = false;
      }
    );
  }

  search(term: string) {
    const searchTerm = term.trim().toLowerCase();
    this.searchTerm = searchTerm;
    
    if (!this.searchTerm) {
      this.isSearching = false;
      this.resetPagination();
      this.loadAllProcesses();
      return;
    }
    
    this.isSearching = true;
    this.isLoading = true;

    if (this.allOperations.length === 0) {
      this.loadAllProcessesForSearch();
      setTimeout(() => {
        this.performSearch();
      }, 500);
    } else {
      this.performSearch();
    }
  }

  private performSearch(): void {
    if (this.allOperations.length === 0) {
      this.operations = [];
      this.totalElements = 0;
      this.isLoading = false;
      return;
    }
    
    const filteredOperations = this.allOperations.filter((operation) => {
      const searchTerm = this.searchTerm.toLowerCase();
      
      return (
        (operation.description && operation.description.toLowerCase().includes(searchTerm)) ||
        (operation.site?.nomSite && operation.site.nomSite.toLowerCase().includes(searchTerm)) ||
        (operation.type?.nom && operation.type.nom.toLowerCase().includes(searchTerm)) ||
        (operation.statut && operation.statut.toLowerCase().includes(searchTerm)) ||
        (operation.debut && this.formatDateForSearch(operation.debut).includes(searchTerm)) ||
        (operation.fin && this.formatDateForSearch(operation.fin).includes(searchTerm))
      );
    });

    const filteredByDate = this.filterPastAndCurrentProcesses(filteredOperations);
    this.operations = this.sortProcessesByStartDate(filteredByDate);
    this.totalElements = filteredByDate.length;
    this.hasMore = false;
    
    console.log(`Recherche "${this.searchTerm}" - ${filteredByDate.length} résultat(s) trouvé(s) après filtre date`);
    this.isLoading = false;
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
    if (this.isSearching) return;
    
    const container = event.target;
    const threshold = 100;
    const position = container.scrollTop + container.offsetHeight;
    const height = container.scrollHeight;

    if (position > height - threshold && this.hasMore && !this.isLoading) {
      this.loadMore();
    }
  }

  actualiserProcess() {
    this.allOperations = [];
    this.resetPagination();
    this.loadAllProcesses();
    this.loadAllProcessesForSearch();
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
                this.resetPagination();
                this.loadAllProcesses();
                this.loadAllProcessesForSearch();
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

  // Méthodes utilitaires pour l'affichage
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

  get ProcessEnCours() {
    const filtered = this.isSearching ? 
      this.operations.filter(i => i.statut === 'en cours') :
      this.operations.filter(i => i.statut === 'en cours');
    
    return this.filterPastAndCurrentProcesses(filtered);
  }

  get ProcessEnAttente() {
    const filtered = this.isSearching ? 
      this.operations.filter(i => i.statut === 'en attente') :
      this.operations.filter(i => i.statut === 'en attente');
    
    return this.filterPastAndCurrentProcesses(filtered);
  }

  get ProcessTermine() {
    const filtered = this.isSearching ? 
      this.operations.filter(i => i.statut === 'cloture') :
      this.operations.filter(i => i.statut === 'cloture');
    
    return this.filterPastAndCurrentProcesses(filtered);
  }

  get ProcessGelee() {
    const filtered = this.isSearching ? 
      this.operations.filter(i => i.statut === 'gelee') :
      this.operations.filter(i => i.statut === 'gelee');
    
    return this.filterPastAndCurrentProcesses(filtered);
  }

  get ProcessSoldee() {
    const filtered = this.isSearching ? 
      this.operations.filter(i => i.statut === 'soldee') :
      this.operations.filter(i => i.statut === 'soldee');
    
    return this.filterPastAndCurrentProcesses(filtered);
  }

  goPa() {
    this.router.navigateByUrl(`/pa`);
  }

  get isActiveSearch(): boolean {
    return this.isSearching && this.searchTerm.length > 0;
  }
}