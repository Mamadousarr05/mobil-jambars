import { Component, Input, OnChanges, OnInit, ViewChild, SimpleChanges } from '@angular/core';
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
import { DrvPlaque } from '../models/drvPlaque';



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
  total_eql: number;
}

@Component({
  selector: 'app-drv-zone-plaque',
  templateUrl: './drv-zone-plaque.component.html',
  styleUrls: ['./drv-zone-plaque.component.scss'],
})
export class DrvZonePlaqueComponent  implements OnInit, OnChanges {


  @ViewChild("chart") chart!: ChartComponent;
  public chartOptions: Partial<ChartOptions> = {};
  drvRaccordes: DrvPlaque[] = [];
  loading: boolean = true;
  @Input() visible: boolean = false;
  
  
  constructor(private statistiqueEql: StatistiquedashboardService) {
    this.chartOptions = {
      series: [
        {
          name: "Nombre de Plaques",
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
        formatter: function (val: any) {
          return val;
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
          text: "Nombre de Plaques",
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
          formatter: function (val: any) {
            return val;
          }
        }
      }
    };
  }

  ngOnInit(): void {
    this.getDrvPlaques();
  }

  ngOnChanges() {
  if (this.visible) {
    this.getDrvPlaques(); 
  }
}


  getDrvPlaques(): void {
    this.loading = true;
    this.statistiqueEql.DrvPlaque().subscribe(
      (res: DrvData[]) => {
        this.drvRaccordes = res;
        this.loading = false;

        const sortedData = [...res].sort((a, b) => b.total_eql - a.total_eql);

        const categories = sortedData.map(item => item.drv);
        const seriesData = sortedData.map(item => item.total_eql);

        this.updateChart(categories, seriesData);
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des statistiques des Communes', error);
        this.loading = false;
      }
    );
  }

  private updateChart(categories: string[], data: number[]): void {
    this.chartOptions.series = [{
      name: "Nombre de Plaques",
      data: data
    }];
    
    this.chartOptions.xaxis = {
      ...this.chartOptions.xaxis,
      categories: categories
    };

    if (this.chart) {
      this.chart.updateOptions(this.chartOptions);
    }
  }

}
