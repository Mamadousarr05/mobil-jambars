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

  kpis: Kpi[] = [];

  loading: boolean | undefined;

  constructor(private kpiService: KpiService) {}

  ngOnInit() {
    this.getStatistiqueKpi();
  }

  activeTab = 'plaqueadeployee';

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  getStatistiqueKpi(): void {
    this.kpiService.getAllStatistiqueKpi().subscribe(
      (res: any) => {
        this.statistiqueKpi = res;
        console.log(this.statistiqueKpi);
        this.kpis = [
          {
            color: "bg-amber-400",
            title: "Plaques déployées",
            value: this.statistiqueKpi?.nb_plaques_deployes || 0,
            scope: "Total Plaques Déployées",
          },
          {
            color: "bg-blue-400",
            title: "EQL déployés",
            value: 739809,
            scope: "EQL Total",
          },
          {
            color: "bg-indigo-400",
            title: "Plaques en retard",
            value: 5,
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
            value: 6,
            scope: "Total Plaques En Travaux",
          },
          {
            color: "bg-yellow-400",
            title: "Plaques en cours de recette",
            value: this.statistiqueKpi?.nb_plaques_recette || 0,
            scope: "Total Plaques En Recette",
          },
          {
            color: "bg-cyan-400",
            title: "NRO sans constitution",
            value: 45,
            scope: "Constitutions Fictives",
          },
        ];
      },
      (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        this.loading = false;
      }
    );
  }
}
