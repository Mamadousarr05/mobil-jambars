import { Component, ViewChild } from "@angular/core";
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexXAxis,
  ApexPlotOptions,
  ApexStroke
} from "ng-apexcharts";

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
};

@Component({
  selector: 'app-basic',
  templateUrl: './basic.component.html',
  styleUrls: ['./basic.component.scss'],
})
export class BasicComponent {
  @ViewChild("chart") chart: ChartComponent | undefined;
  public chartOptions: Partial<ChartOptions>;

  constructor() {
    this.chartOptions = {
      series: [
        {
          name: "basic",
          data: [400, 430, 448, 470, 540, 580, 690, 720, 800, 900, 1000, 1100, 1200, 1380]
        }
      ],
      chart: {
        type: "bar",
        height: 400
      },
      plotOptions: {
        bar: {
          horizontal: true,
          borderRadius: 5, 
        }
      },
      stroke: {
        show: true,
        width: 2,   
        colors: ["#FFA500"] 
      },
      dataLabels: {
        enabled: false
      },
      xaxis: {
        categories: [
          "Dakar", "Diourbel", "Fatick", "Kaffrine", "Kaolack",
          "Kédougou", "Kolda", "Louga", "Matam", "Saint-Louis",
          "Sédhiou", "Tambacounda", "Thiès", "Ziguinchor"
        ]
      }
    };
  }
}
