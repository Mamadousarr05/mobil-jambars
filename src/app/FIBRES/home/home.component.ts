import { Component, OnInit } from '@angular/core';
import { KpiService } from '../services/kpi.service';

export interface Kpi {
  title: string;
  value: number;
  color: string;
  scope: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  statistiqueKpi: any = {};
  statistiquenro: any = {};
  navMenu: any [] = [
    {
      title: 'Accueil',
      icon: 'home-outline',
      route: '/home'
    },{
    title: 'Dashboard',
    icon: 'stats-chart-outline',
    route: '/fibre/home'
  },
  {
    title: 'Plaques',
    icon: 'grid-outline',
    route: '/fibre/data'
  },
  {
    title: 'Carte',
    icon: 'map-outline',
    route: '/fibre/carte'
  }
  
  
  ];
  kpis: Kpi[] = [];

  loading: boolean | undefined;
  isMapReady = false;

  constructor(private kpiService: KpiService) {}

  ngOnInit() {
    this.getStatistiqueKpi();
    this.getnro();
    // Simule un délai de chargement
    setTimeout(() => {
      this.isMapReady = true;
    }, 500);
  
  }

  activeTab = 'plaqueadeployee';

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  getStatistiqueKpi(): void {
    this.kpiService.getAllStatistiqueKpi().subscribe(
      (res: any) => {
        this.statistiqueKpi = res;
        
        this.kpis = [
          {
            color: "bg-gray-400",
            title: "Plaques déployées",
            value: this.statistiqueKpi?.nb_plaques_deployes || 0,
            scope: "Total Plaques Déployées",
          },
          {
            color: "bg-jambars-blue",
            title: "EQL déployés",
            value: this.statistiqueKpi?.eql_total || 0,
            scope: "EQL Total",
          },
          {
            color: "bg-indigo-400",
            title: "Plaques en retard",
            value: this.statistiqueKpi?.nb_plaques_retard || 0,
            scope: "Total Plaques En Retard",
          },
          {
            color: "bg-slate-400",
            title: "Plaques non déployés",
            value: this.statistiqueKpi?.nb_plaques_non_deployes || 0,
            scope: "Total Plaques Non Déployés",
          },
          {
            color: "bg-pink-400",
            title: "Plaques en cours de design",
            value: this.statistiqueKpi?.nb_plaques_design || 0,
            scope: "Total Plaques En Design",
          },
          {
            color: "bg-red-400",
            title: "Plaques en cours de travaux",
            value: this.statistiqueKpi?.nb_plaques_travaux || 0,
            scope: "Total Plaques En Travaux",
          },
          {
            color: "bg-amber-400",
            title: "Plaques en cours de recette",
            value: this.statistiqueKpi?.nb_plaques_recette || 0,
            scope: "Total Plaques En Recette",
          },
          
        ];
      },
      (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        this.loading = false;
      }
    );
  }

  getnro(): void {
    this.kpiService.getNro().subscribe(
      (res: any) => {
        this.statistiquenro = res;
        //console.log(this.statistiquenro);
        }, (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        this.loading = false;
        }
      );
  
  }

}
