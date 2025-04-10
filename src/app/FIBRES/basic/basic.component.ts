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

  
        const categories = this.eqlByRegions
          .filter(item => item.region !== "-") 
          .map(item => item.region);
        const data = this.eqlByRegions
          .filter(item => item.region !== "-")
          .map(item => item.total_eql)
          .filter((value): value is number => value !== undefined);

       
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
            formatter: (val) => val.toLocaleString(),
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
      (error:any) => {
        console.error('Erreur lors de la récupération des statistiques', error);
        this.loading = false;
      }
    );
  }
}
