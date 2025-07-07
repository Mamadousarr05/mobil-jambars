import { Component, Input, OnChanges, OnInit, ViewChild } from '@angular/core';
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexYAxis,
  ApexAnnotations,
  ApexFill,
  ApexStroke,
  ApexGrid
} from "ng-apexcharts";
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis;
  xaxis: any;
  annotations: ApexAnnotations;
  fill: ApexFill;
  stroke: ApexStroke;
  grid: ApexGrid;
  colors: string[];
  tooltip?: any; 
};

interface DrvData {
  drv: string;
  taux: number;
}


@Component({
  selector: 'app-drv-taux',
  templateUrl: './drv-taux.component.html',
  styleUrls: ['./drv-taux.component.scss'],
})
export class DrvTauxComponent  implements OnInit, OnChanges {

  @ViewChild("chart") chart!: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  drvRaccordes: DrvData[] = [];
  loading: boolean = false;
  @Input() visible: boolean = false;

  constructor(private statistiqueEql: StatistiquedashboardService) {
    this.chartOptions = {
      series: [
        {
          name: "Taux d'occupation",
          data: []
        }
      ],
      colors: ["#138d75"],
      chart: {
        height: 350,
        type: "bar",
        toolbar: {
          show: true,
          tools: {
            download: true,
            selection: true,
            zoom: true,
            zoomin: true,
            zoomout: true,
            pan: true,
            reset: true 
          },
          autoSelected: 'zoom' 
        }
      },
      plotOptions: {
        bar: {
          columnWidth: "50%",
          distributed: false,
          borderRadius: 4,
          dataLabels: {
            position: 'top'
          }
        }
      },
      dataLabels: {
        enabled: true,
        style: {
          fontSize: '12px',
          colors: ["#333"]
        },
        offsetY: -20,
        formatter: function(val: any) {
           return val + "%";
        }
      },
      stroke: {
        width: 1,
        colors: ["#fff"]
      },
      grid: {
        row: {
          colors: ["#fff", "#f2f2f2"]
        }
      },
      xaxis: {
        labels: {
          rotate: -45,
          style: {
            colors: "#333",
            fontSize: "12px"
          }
        },
        categories: [],
        tickPlacement: "on"
      },
      yaxis: {
        title: {
          text: "Taux d'occupation par DRV",
          style: {
            color: "#333"
          }
        },
        labels: {
          style: {
            colors: "#333"
          }
        }
      },
      fill: {
        type: "solid",
        colors: ["#138d75"],
        opacity: 1
      },
      tooltip: {
        enabled: true,
        y: {
          formatter: function(val: any) {
            return val;
          }
        }
      }
    };
  }
  
  ngOnInit(): void {
    this.getDrvTaux();
  }

     getDrvTaux(): void {
  this.statistiqueEql.getAllDrvByTaux().subscribe(
    (res: DrvData[]) => {
      this.drvRaccordes = res;
      const categories = res.map(item => item.drv);
      const seriesData = res.map(item => item.taux);

      this.updateChart(categories, seriesData);
    },
    (error: any) => {
      console.error('Erreur lors de la récupération des DRV raccordés', error);
    }
  );
}

      private updateChart(categories: string[], data: number[]): void {
      this.chartOptions = {
        ...this.chartOptions,
        series: [{
          name: "Taux d'occupation",
          data: data
        }],
        xaxis: {
          ...this.chartOptions.xaxis,
          categories: categories,
          type: 'category',
          tickPlacement: 'on',
          labels: {
            ...this.chartOptions.xaxis?.labels,
            rotate: -45,
            style: {
              fontSize: '12px',
              colors: "#333"
            }
          }
        }
      };

      if (this.chart) {
        this.chart.updateOptions(this.chartOptions);
      }
    }
 

  ngOnChanges() {
    if (this.visible) {
      this.getDrvTaux();
    }
}

}
