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
  filteredOperations: Process[] = [];
  allOperations: Process[] = []; 
  users: User[] = [];
  isAdmin: boolean = false;

  
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;
  isLoading = false;
  hasMore = true;
  searchTerm = '';
  isSearching = false;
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
    
  }

  filterProcessesByUser(processes: Process[]): Process[] {
    if (!this.currentUser?.email) {
      return [];
    }
    
    const userEmail = this.currentUser.email.toLowerCase();
    
    return processes.filter(process => {
      if (!process.taches || process.taches.length === 0) {
        return false;
      }

      return process.taches.some(tache => {
        const porteurEmail = tache.porteur?.email?.toLowerCase();
        return porteurEmail === userEmail;
      });
    });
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
      return Promise.resolve();
    }

    const email = user.email;

    return new Promise((resolve) => {
      this.operationService.getProcessByEmail(email, 0, 100, {}).subscribe(
        (res: any) => {
          if (res.data && res.data.content) {
            this.allOperations = res.data.content;
          }
          resolve();
        },
        error => {
          resolve();
        }
      );
    });
  }

    loadAllProcesses(append: boolean = false): void {
      if (this.isLoading || (!append && this.isSearching)) return;

      this.isLoading = true;
      const user = this.authService.getUser();

      if (!user || !user.email) {
        this.isLoading = false;
        return;
      }

      const email = user.email;

      const adminEmails = [
        "mouhamadoumoustapha.sy2@orange-sonatel.com",
        "elhadjialassane.fall@orange-sonatel.com",
        "Madiou.BA@orange-sonatel.com",
        "ibrahima.ndiaye2@orange-sonatel.com",
        "fatou.sylla@orange-sonatel.com",
        "idy.watt@orange-sonatel.com",
      ];
      this.isAdmin = adminEmails.includes(email);

      const today = new Date();
      const formattedDate = today.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });

      let filterObject: any = {
        "debut": {
          value: formattedDate,
          matchMode: "lessThanOrEqualTo"
        }
      };

      if (!this.isAdmin) {
        filterObject["porteur.email"] = {
          value: email,
          matchMode: "equals"
        };
      }

      const apiFilters = {
        filters: JSON.stringify(filterObject)
      };

      if (!append) this.currentPage = 0;

      this.operationService
        .getProcessByEmail(email, this.currentPage, this.pageSize, apiFilters)
        .subscribe(
          (res: any) => {
            if (res.data && res.data.content) {
              this.operations = append
                ? [...this.operations, ...res.data.content]
                : res.data.content;

              this.filteredOperations = this.operations;

              this.totalElements = res.data.totalElements;
              this.totalPages = res.data.totalPages;
              this.hasMore = !res.data.last;
            //  this.currentPage++;
            }

            this.isLoading = false;
          },
          error => {
            console.error('Error loading processes:', error);
            this.isLoading = false;
          }
        );
    }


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

    if (this.allOperations.length === 0) {
      this.loadAllProcessesForSearch().then(() => {
        this.performSearch();
      });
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
    
    const searchTerm = this.searchTerm.toLowerCase();
    
    const filteredOperations = this.allOperations.filter((operation) => {
      const siteName = operation.site?.nomSite || '';
      const siteNameMatch = siteName.toLowerCase().includes(searchTerm);
      
      const description = operation.description || '';
      const descriptionMatch = description.toLowerCase().includes(searchTerm);
      
      return siteNameMatch || descriptionMatch;
    });

    const filteredByUser = this.filterProcessesByUser(filteredOperations);
    const filteredByDate = filteredByUser.filter(process => !!process.debut);

    this.operations = this.sortProcessesByStartDate(filteredByDate);
    this.filteredOperations = this.operations;
    this.totalElements = filteredByDate.length;
    this.hasMore = false;
    
    this.isLoading = false;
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
    this.filteredOperations = [];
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
      if (this.isSearching || this.isLoading) return;
      
      const threshold = 100;
      const position = window.scrollY + window.innerHeight;
      const height = document.documentElement.scrollHeight;

      if (position > height - threshold && this.hasMore) {
        this.loadMore();
      }
    }

    onContainerScroll(event: any): void {
      if (this.isSearching || this.isLoading) return;
      
      const container = event.target;
      const threshold = 50;
      const position = container.scrollTop + container.offsetHeight;
      const height = container.scrollHeight;

      if (position > height - threshold && this.hasMore) {
        this.loadMore();
      }
    }



  actualiserProcess() {
    this.allOperations = [];
    this.operations = [];
    this.filteredOperations = [];
    this.currentPage = 0; 
    this.hasMore = true; 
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
                this.operations = [];
                this.filteredOperations = [];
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
    return this.filteredOperations.filter(i => i.statut === 'en cours');
  }

  get ProcessEnAttente() {
    return this.filteredOperations.filter(i => i.statut === 'en attente');
  }

  get ProcessTermine() {
    return this.filteredOperations.filter(i => i.statut === 'cloture');
  }

  get ProcessGelee() {
    return this.filteredOperations.filter(i => i.statut === 'gelee');
  }

  get ProcessSoldee() {
    return this.filteredOperations.filter(i => i.statut === 'soldee');
  }

  goPa() {
    this.router.navigateByUrl(`/pa`);
  }

  get isActiveSearch(): boolean {
    return this.isSearching && this.searchTerm.length > 0;
  }
}