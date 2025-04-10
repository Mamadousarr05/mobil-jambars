import { Component, ViewChild, OnInit } from "@angular/core";
import { ChartComponent } from "ng-apexcharts";
import { StatistiquedashboardService } from "../services/statistiquedashboard.service";
import { PlaqueByRegion } from "../models/plaqueRegion";

import {
  ApexNonAxisChartSeries,
  ApexResponsive,
  ApexChart,
  ApexLegend,
  ApexFill,
  ApexDataLabels
} from "ng-apexcharts";

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  labels: string[];
  colors: string[];
  legend: ApexLegend;
  fill: ApexFill;
  dataLabels: ApexDataLabels;
};

@Component({
  selector: 'app-pie',
  templateUrl: './pie.component.html',
  styleUrls: ['./pie.component.scss'],
})
export class PieComponent implements OnInit {
  @ViewChild("chart") chart: ChartComponent | undefined;
  public chartOptions: Partial<ChartOptions> = {};
  loading: boolean | undefined;
  plaqueRegions: PlaqueByRegion[] = [];

  constructor(private statistiqueGraphe: StatistiquedashboardService) {}

  ngOnInit(): void {
    this.getPlaquesByRegions();
  }

  getPlaquesByRegions(): void {
    this.statistiqueGraphe.getAllPlaquesByRegion().subscribe(
      (res: any) => {
        this.plaqueRegions = res;

        const labels = this.plaqueRegions.map(item => item.region).filter((region): region is string => region !== undefined);
        const series = this.plaqueRegions.map(item => item.count ?? 0);

        this.chartOptions = {
          series: series,
          chart: {
            width: 550,
            height: 550,
            type: "pie"
          },
          labels: labels,
          colors: [
            "#ff8000", "#faf43f", "#adfa3f", "#3ffae6", "#05a211",
            "#31aafd", "#fcdb63", "#5c0050", "#6a63fc", "#01fdad",
            "#46e4fd", "#ff0101", "#1ea5f7", "#A6FF33", "#2f595a"
          ],
          dataLabels: {
            enabled: true,
            formatter: (val, opts) => {
              return `${opts.w.globals.labels[opts.seriesIndex]}: ${typeof val === 'number' ? val.toFixed(1) : val}%`;
            },
            style: {
              fontSize: "12px",
              fontWeight: "bold",
              colors: ["#ffffff"],
            },
            dropShadow: {
              enabled: true,
              top: 1,
              left: 1,
              blur: 2,
              color: "#000",
              opacity: 0.7
            }
          }
          ,
          responsive: [   
            {
              breakpoint: 480,
              options: {
                chart: {
                  width: 300
                },
                legend: {
                  position: "bottom"
                }
              }
            }
          ],
          legend: {
            position: "right"
          },
          fill: {
            type: "solid"
          }
        };
      },
      (error:any) => {
        console.error('Erreur lors de la récupération des statistiques', error);
        this.loading = false;
      }
    );
  }
}
