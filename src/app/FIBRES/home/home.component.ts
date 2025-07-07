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

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  statistiqueKpi: any = {};
  statistiquenro: any = {};
  kpis: Kpi[] = [];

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
      
      this.activeMetric = 'raccordes';
      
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
            title: "Plaques non déployés",
            value: this.statistiqueKpi?.nb_plaques_non_deployes || 0,
            scope: "NON DEPLOYEES",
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
    const clickableScopes = ['NON DEPLOYEES', 'DEPLOYEES', 'EN RETARD', 'FICTIVES'];
    return clickableScopes.includes(scope);
  }

  

}
