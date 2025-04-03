import { Component, ViewChild, OnInit } from "@angular/core";
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexXAxis,
  ApexPlotOptions,
  ApexStroke
} from "ng-apexcharts";
import { StatistiquedashboardService } from "../services/statistiquedashboard.service";
import { EQLByRegion } from "../models/EqlRegion";

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  colors: string[];
};

@Component({
  selector: 'app-basic',
  templateUrl: './basic.component.html',
  styleUrls: ['./basic.component.scss'],
})
export class BasicComponent implements OnInit {
  @ViewChild("chart") chart: ChartComponent | undefined;
  public chartOptions: Partial<ChartOptions> = {};
  eqlByRegions: EQLByRegion[] = [];
  loading: boolean = false;

  constructor(private statistiqueGraphe: StatistiquedashboardService) {}

  ngOnInit(): void {
    this.getEqlRegions();
  }

  getEqlRegions(): void {
    this.statistiqueGraphe.getAllEqlByRegion().subscribe(
      (res: any) => {
        this.eqlByRegions = res;

        // Filtrer les régions valides et extraire les données
        const categories = this.eqlByRegions
          .filter(item => item.region !== "-") // Exclure les valeurs "-"
          .map(item => item.region);
        const data = this.eqlByRegions
          .filter(item => item.region !== "-")
          .map(item => item.total_eql)
          .filter((value): value is number => value !== undefined);

        // Mise à jour du graphique
        this.chartOptions = {
          series: [
            {
              name: "Total EQL",
              data: data
            }
          ],
          chart: {
            type: "bar",
            height: 400
          },
          colors: ["#FF4500"],
          plotOptions: {
            bar: {
              horizontal: true,
              borderRadius: 5
            }
          },
          stroke: {
            show: false
          },
          dataLabels: {
            enabled: true,
            formatter: (val) => val.toLocaleString(), // Format avec séparateurs
            style: {
              fontSize: "12px",
              colors: ["#ffffff"]
            }
          },
          xaxis: {
            categories: categories
          }
        };
      },
      (error) => {
        console.error('Erreur lors de la récupération des statistiques', error);
        this.loading = false;
      }
    );
  }
}
