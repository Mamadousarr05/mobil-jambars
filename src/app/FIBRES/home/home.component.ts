import { Component, OnInit } from '@angular/core';
import { KpiService } from '../services/kpi.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

export interface Kpi {
  title: string;
  value: number;
  color: string;
  scope: string;
}

export interface KpiDensif {
  title: string;
  value: number;
  color: string;
  scope: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  statistiqueKpi: any = {};
  DensifKpi: any = {};
  statistiquenro: any = {};
  kpis: Kpi[] = [];
  kpisDensif: KpiDensif[] = [];

  loading: boolean | undefined;
  isMapReady = false;
  isReady = false;
  activeMetric: string = 'raccordes';
  isCollapsed: boolean = true;


shouldDisplay(metric: string): boolean {
  return !this.isCollapsed && this.activeMetric === metric;
}




  constructor(private kpiService: KpiService, private router: Router) {
    const savedMetric = localStorage.getItem('activeMetric');
    if (savedMetric) {
      this.activeMetric = savedMetric;
    }
  }

  setActiveMetric(metric: string): void {
    this.activeMetric = metric;
    localStorage.setItem('activeMetric', metric);
  }


    ngOnInit() {
      this.getStatistiqueKpi();
      this.getnro();
      this.getDensificationKpi();
      
      this.activeMetric = 'plaques';
      
      setTimeout(() => {
        this.isMapReady = true;
      }, 500);

      setTimeout(() => {
        this.isReady = true;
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
            scope: "DEPLOYEES",
          },
          {
            color: "bg-jambars-blue",
            title: "EQL déployés",
            value: this.statistiqueKpi?.eql_total || 0,
            scope: "EQL Global",
          },
          {
            color: "bg-indigo-400",
            title: "Plaques en retard",
            value: this.statistiqueKpi?.nb_plaques_retard || 0,
            scope: "EN RETARD",
          },
          {
            color: "bg-red-600",
            title: "Plaques en cours déploiement",
            value: this.statistiqueKpi?.nb_plaques_non_deployes || 0,
            scope: "EN DEPLOIEMENT",
          },
          {
            color: "bg-pink-400",
            title: "Plaques en design",
            value: this.statistiqueKpi?.nb_plaques_design || 0,
            scope: "EN DESIGN",
          },
          {
            color: "bg-red-400",
            title: "Plaques en travaux",
            value: this.statistiqueKpi?.nb_plaques_travaux || 0,
            scope: "EN TRAVAUX",
          },
          {
            color: "bg-amber-400",
            title: "Plaques en recette",
            value: this.statistiqueKpi?.nb_plaques_recette || 0,
            scope: "EN RECETTE",
          },
          
        ];
      },
      (error:any) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        this.loading = false;
      }
    );
  }

  getDensificationKpi(): void {
    this.kpiService.getAllDensificationKpi().subscribe(
      (res: any) => {
        this.DensifKpi = res;

        console.log('Densification KPI:', this.DensifKpi);
        
        this.kpisDensif = [
        {
          color: "bg-emerald-400",
          icon: "checkmark-done-outline",
          title: "Plaques densifiées",
          value: this.DensifKpi?.nbre_plaques_densifies || 0,
          scope: "DENSIFIÉES",
        },
        {
          color: "bg-sky-500",
          icon: "pencil-outline", 
          title: "Plaques en design densif",
          value: this.DensifKpi?.nbre_plaques_en_design_densif || 0,
          scope: "DESIGN DENSIF",
        },
        {
          color: "bg-fuchsia-400",
          icon: "construct-outline",
          title: "Plaques en travaux densif",
          value: this.DensifKpi?.nbre_plaques_en_travaux_densif || 0,
          scope: "TRAVAUX DENSIF",
        }
      ];

      },
      (error:any) => {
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
        }, (error:any) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        this.loading = false;
        }
      );
  
  }

  navigateWithTab(scope: string) {
    const tabMapping: {[key: string]: string} = {
      'DEPLOYEES': 'globalPlaquesOuvertes',  
      'NON DEPLOYEES': 'plaqueNondeployee',  
      'EN RETARD': 'plaqueadeployee',
      'FICTIVES': 'globalPlaquesFIOO',
      'DENSIFIÉES': 'plaqueDensifiees',
      'DESIGN DENSIF': 'plaqueEnDesignDensifs',
      'TRAVAUX DENSIF': 'plaqueEnTravauxDensifs',

    };
  
    if (!this.isClickable(scope)) {
      return;
    }
  
    const tabName = tabMapping[scope];
    if (tabName) {
      this.router.navigate(['/fibres/data'], {
        queryParams: { tab: tabName },
        queryParamsHandling: 'merge' 
      });
    }
  }

  isClickable(scope: string): boolean {
    const clickableScopes = ['NON DEPLOYEES', 'DEPLOYEES', 'EN RETARD', 'FICTIVES', 'DENSIFIÉES', 'DESIGN DENSIF', 'TRAVAUX DENSIF'];
    return clickableScopes.includes(scope);
  }

  

}
