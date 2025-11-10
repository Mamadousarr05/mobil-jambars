import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Ticket } from 'src/app/_models/tache';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import { ModalTraitementComponent } from '../modal-traitement/modal-traitement.component';

@Component({
  selector: 'app-historique-pa',
  templateUrl: './historique-pa.component.html',
  styleUrls: ['./historique-pa.component.scss'],
})
export class HistoriquePaComponent implements OnInit {

  @ViewChild('scrollContainer', { static: false }) scrollContainer!: ElementRef;

  operations: Ticket[] = [];
  allPA: Ticket[] = []; 
  users: User[] = [];
  activePAId: number | null = null;
    
  currentPage = 0;
  pageSize = 10; 
  totalElements = 0;
  totalPages = 0;
  isLoading = false;
  hasMore = true;
  searchTerm = '';
  isSearching = false;

  constructor(
    private router: Router, 
    private operationService: ProcessService,  
    private authService: AuthenticationService, 
    private alertController: AlertController, 
    private modalController: ModalController,
  ) { }

  ngOnInit() {
    this.loadAllPA();
  }

  goBack() {
    this.router.navigateByUrl(`/process`);
  }

  loadAllPA(append: boolean = false): void {
    if (this.isLoading || (!append && this.isSearching)) return;

    this.isLoading = true;
    const user = this.authService.getUser();
    
    if (!user || !user.email) {
      console.error('Aucun utilisateur connecté ou email introuvable');
      this.isLoading = false;
      return;
    }

    this.operationService.getHistoriquePA(this.currentPage, this.pageSize).subscribe(
      (res: any) => {
        if (res.data && res.data.content) {
          let processedData = res.data.content;

          processedData = processedData.filter(
            (item: any) => item.instance?.nominstance === 'Action Corrective'
          );

          if (append) {
            this.operations = [...this.operations, ...processedData];
          } else {
            this.operations = processedData;
            this.currentPage = 0;
          }

          this.totalElements = res.data.totalElements;
          this.totalPages = res.data.totalPages;
          this.hasMore = !res.data.last;
          
        }
        this.isLoading = false;
      },
      error => {
        console.error('Erreur lors du chargement:', error);
        this.isLoading = false;
      }
    );
  }

  onContainerScroll(event: any): void {
    if (this.isSearching || this.isLoading || !this.hasMore) return;
    
    const container = event.target;
    const threshold = 100;
    const position = container.scrollTop + container.offsetHeight;
    const height = container.scrollHeight;

    if (position > height - threshold) {
      this.loadMore();
    }
  }

  loadMore(): void {
    if (!this.isSearching && this.hasMore && !this.isLoading) {
      this.currentPage++;
      console.log(`Chargement de la page ${this.currentPage}`);
      this.loadAllPA(true);
    }
  }

  toggleDetails(paId: number): void {
    this.activePAId = this.activePAId === paId ? null : paId;
  }

  async onTraiterAction(id: number) {
    const modal = await this.modalController.create({
      component: ModalTraitementComponent,
      cssClass: 'no-background-modal',
      backdropDismiss: true,
      showBackdrop: false
    });

    await modal.present();
    const { data } = await modal.onWillDismiss();

    if (data) {
      this.processTraitement(id, data.commentaire, data.fichiers);
    }
  }

  private processTraitement(id: number, commentaire: string, fichiers: File[]) {
    this.isLoading = true;
    this.operationService.getTraiterAction(id.toString(), commentaire, fichiers).subscribe({
      next: () => {
        this.showSuccessPopup('Action traitée avec succès !');
        this.isLoading = false;
      },
      error: (err) => {
        this.showErrorPopup('Erreur lors du traitement : ' + (err.error?.message || err.message));
        this.isLoading = false;
      },
    });
  }

  async showErrorPopup(message: string) {
    const alert = await this.alertController.create({
      header: 'Erreur',
      message: message,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async showSuccessPopup(message: string) {
    const alert = await this.alertController.create({
      header: 'Succès',
      message: message,
      buttons: ['OK'],
    });
    await alert.present();
  }
}