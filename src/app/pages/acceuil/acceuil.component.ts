import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Process } from 'src/app/_models/process';
import { Projet } from 'src/app/_models/projet';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import { ProjetService } from 'src/app/services/projet.service';

@Component({
  selector: 'app-acceuil',
  templateUrl: './acceuil.component.html',
  styleUrls: ['./acceuil.component.scss'],
})
export class AcceuilComponent  implements OnInit {
  process: Process[] = [];
 
  currentUser: any;
  filteredProjets: Projet[] = [];
  selectedProject: Projet | null = null;
  // Projet sélectionné pour filtrage
  subscriptions: Subscription = new Subscription();
  loadingCards: number[] = Array(6).fill(0); // 6 cartes grises par défaut
 
  constructor(
    private processService: ProcessService,
    private authService: AuthenticationService,
   
    private projetService: ProjetService
  ) {}

  ngOnInit(): void {
    this.getCurrentUser();
    // this.loadProcesses();
    this.loadProcessesDashboard()
  }



  getCurrentUser(): void {
    this.currentUser = this.authService.getUser();
    console.log('le user',this.currentUser);
    
  }

  isLoading: Boolean = false;


  getStatutCounts(processType: any): any[] {
    const statuts = ['en attente', 'en cours', 'cloture', 'en retard'];
  
    // Crée une map temporaire pour accès rapide
    const map = new Map<string, number>();
    for (const item of processType.data) {
      map.set(item.statut, item.count);
    }
  
    return statuts.map((s) => ({
      statut: s,
      count: map.get(s) || 0,
    }));
  }
  statData = [
    { statut: 'en attente', count: 5 },
    { statut: 'en cours', count: 8 },
    { statut: 'cloture', count: 3 },
    { statut: 'en retard', count: 1 },
  ];
  
  getCount(data: any[], statut: string): number {
    const found = data.find(d => d.statut === statut);
    return found ? found.count : 0;
  }
  
  getFormattedStatus(processType: any): { statut: string; count: number; bg: string; icon: string }[] {
    const defaultStatus = [
      { statut: 'en attente', bg: 'bg-warning', icon: 'pi pi-clock' },
      { statut: 'en cours', bg: 'bg-primary', icon: 'pi pi-spinner' },
      { statut: 'cloture', bg: 'bg-success', icon: 'pi pi-check-circle' },
      { statut: 'en retard', bg: 'bg-danger', icon: 'pi pi-exclamation-triangle' }
    ];
  
    const map = new Map<string, number>();
    for (const d of processType.data) {
      map.set(d.statut, Number(d.count));
    }
  
    return defaultStatus.map((s) => ({
      statut: s.statut,
      count: map.get(s.statut) || 0,
      bg: s.bg,
      icon: s.icon
    }));
  }
  getIconByType(type: string): string {
    switch (type.toLowerCase()) {
      case 'inspection': return 'pi pi-search';
      case 'deploiement site': return 'pi pi-sitemap';
      case 'extension energie': return 'pi pi-bolt';
      case 'resiliation': return 'pi pi-times-circle';
      case 'recherche site': return 'pi pi-map-marker';
      default: return 'pi pi-tags';
    }
  }
  
  
  getCardStyle(statut: string): string {
    switch (statut) {
      case 'en attente': return 'bg-yellow-500';
      case 'en cours': return 'bg-blue-500';
      case 'cloture': return 'bg-green-500';
      case 'en retard': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  }
  
  getIcon(statut: string): string {
    switch (statut) {
      case 'en attente': return 'pi pi-clock';
      case 'en cours': return 'pi pi-spinner';
      case 'cloture': return 'pi pi-check-circle';
      case 'en retard': return 'pi pi-exclamation-triangle';
      default: return 'pi pi-question';
    }
  }
  // formatStatutLabel(label: string): string {
  //   return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
  // }
  
  
  getProcessGradient(type: string): string {
    switch (type.toLowerCase()) {
      case 'recherche site':
        return 'linear-gradient(135deg, #28a745, #218838)'; // Vert (succès, validation)
      case 'deploiement site':
        return 'linear-gradient(135deg, #007bff, #0056b3)'; // Bleu vif (action, réseau)
      case 'extension energie':
        return 'linear-gradient(135deg, #ffc107, #e0a800)'; // Jaune énergie (batterie)
      case 'resiliation':
        return 'linear-gradient(135deg, #dc3545, #bd2130)'; // Rouge (arrêt, suppression)
      case 'inspection':
        return 'linear-gradient(135deg, #17a2b8, #117a8b)'; // Cyan (analyse, exploration)
      case 'rehabilitation':
        return 'linear-gradient(135deg, #ffc107, #e0a800)'; // Jaune énergie (batterie)
      case 'redesign':
        return 'linear-gradient(135deg, #fd7e14, #e8590c)'; // Orange intense (modification visuelle)
      case 'extension site':
        return 'linear-gradient(135deg, #fd7e14, #e8590c)'; // Orange intense (modification visuelle)
      default:
        return 'linear-gradient(135deg, #6c757d, #495057)'; // Gris (neutre, inconnu)
    }
  }
  
  
  
  getTotalProcess(statusList: any[]): number {
    return statusList.reduce((total, s) => total + (s.count || 0), 0);
  }
  
  processeDashboard:any
  filterKeyword: string = '';
getDashboardParams(): any {
    const keyword = this.filterKeyword?.trim();
    if (keyword) {
      const filterObject = {
        "projet.nomProjet": {
          value: keyword,
          matchMode: "startsWith"
        }
      };
      return { filters: JSON.stringify(filterObject) };
    }
    return {}; // aucun filtre
  }

  loadProcessesDashboard(): void {
    this.isLoading = true;
  
   let params=this.getDashboardParams()
    this.processService
      .loadProcessDashboard(this.currentUser.email, params)
      .subscribe(
        (response: any) => {
          if (response && response.data) {
            console.log('response',response.data);
            
            this.processeDashboard = this.sortProcesses([
              ...response.data.filter((group: any) =>
                ['RECHERCHE SITE', 'DEPLOIEMENT SITE', 'EXTENSION SITE', 'REHABILITATION'].includes(group.type.toUpperCase())
              )
            ]);
            
          }
          this.isLoading = false;
        },
        (error) => {
          console.error('Erreur lors du chargement des processus', error);
          this.isLoading = false;
        }
      );
  }
  sortProcesses(processes: any[]): any[] {
    const order = ['DEPLOIEMENT SITE', 'EXTENSION SITE', 'RECHERCHE SITE', 'REHABILITATION'];
    return order
      .map(type => processes.find(p => p.type.toUpperCase() === type))
      .filter(Boolean); // Évite les `undefined` si un type est manquant
  }
  
  
  getStatusColorClass(statut: string): string {
    switch (statut.toLowerCase()) {
      case 'en attente': return 'bg-white text-gray-700';
      case 'en cours': return 'bg-white text-gray-700';
      case 'cloture': return 'bg-white text-gray-700';
      case 'en retard': return 'bg-white text-gray-700';
      case 'gele': return 'bg-white text-gray-700';
      case 'abandonner': return 'bg-white text-gray-700';
      default: return 'bg-white text-gray-700';
    }
  }
  
  // Calculer les statistiques des processus


  // Calculer les statistiques des sites pour un type de processus
  

  // Récupérer les données du graphique en fonction du type de processus



  

  // filterProjet(event: AutoCompleteCompleteEvent): void {
  //   const query = event.query;
  //   if (typeof query === 'string' && query.length >= 3) {
  //     this.projetService.autocomplete(query).subscribe({
  //       next: (apiResponse: any) => {
  //         this.filteredProjets = Array.isArray(apiResponse.data)
  //           ? apiResponse.data
  //           : [];
  //       },
  //       error: (error) =>
  //         console.error('Erreur lors du filtrage des projets', error),
  //     });
  //   }
  // }
  filteredProcesses: Process[] = [];
  // onProjectSelect(): void {
  //   if (!this.selectedProject) {
  //     // Aucun projet sélectionné, réinitialiser le filtre
  //     this.filteredProcesses = [...this.process];
     
  //     return;
  //   }

  //   // Appliquer le filtre par nom du projet
  //   this.filteredProcesses = this.process.filter(
  //     (process) =>
  //       process.projet?.nomProjet?.toLowerCase() ===
  //       this.selectedProject?.nomProjet.toLowerCase()
  //   );

  //   // Vérifier si des processus ont été trouvés
  //   if (this.filteredProcesses.length === 0) {
  //     this.message.showToast(
  //       'warn',
  //       'Aucun résultat',
  //       'Aucun processus trouvé pour ce projet.'
  //     );
  //   } else {
  //     this.message.showToast(
  //       'info',
  //       'Filtre appliqué',
  //       `Filtré par le projet : ${this.selectedProject.nomProjet}`
  //     );
  //   }

  //   // Mettre à jour les statistiques après filtrage
  
  // }

  // Méthode pour mettre à jour les statistiques des processus et des sites filtrés


  resetFilters(): void {
    this.selectedProject = null;
    this.process = [...this.process]; // Réinitialise à partir de la copie
    // this.message.showToast(
    //   'info',
    //   'Filtre réinitialisé',
    //   'Tous les processus sont affichés.'
    // );
  
  }

}
