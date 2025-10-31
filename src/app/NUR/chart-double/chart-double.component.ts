import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { AnnotationStyle, ApexOptions } from 'ng-apexcharts';
import {
  ApexAxisChartSeries,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexChart,
  ApexXAxis,
  ApexYAxis,
  ApexTooltip,
  ApexPlotOptions,
  ChartComponent,
  ApexResponsive
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  title: ApexTitleSubtitle;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  responsive: ApexResponsive[];
  colors:any;
  tooltip:any;
  annotations:AnnotationStyle;
  markers:any;
};

@Component({
  selector: 'app-chart-double',
  templateUrl: './chart-double.component.html',
  styleUrls: ['./chart-double.component.scss'],
})
export class ChartDoubleComponent  implements OnInit,OnChanges {

  @Input() title: string = '';
  @Input() xlabel: string= '';
  @Input() name1: string = '';
  @Input() name2: string = '';
  @Input() dates: any[] = [];
  @Input() nur: any[] = [];
  @Input() nur2: any[] = [];
  @Input() colors: string[] = [];
  @Input() seuil: number = 0;
  searching = false;
  ready = false;

  chartOptions!: Partial<ApexOptions>;

  ngOnInit() {
   
    
  }
  ngOnChanges(changes: SimpleChanges): void {
   
    this.createChart();
  }

  createChart() {
    console.log('🎨 [chart-double] createChart appelé');
    console.log('🎨 [chart-double] dates:', this.dates);
    console.log('🎨 [chart-double] nur:', this.nur);
    console.log('🎨 [chart-double] nur2:', this.nur2);
    console.log('🎨 [chart-double] Vérification alignement:');
    for (let i = 0; i < Math.min(this.dates.length, this.nur.length); i++) {
      if (this.nur[i] !== 0) {
        console.log(`   Date[${i}]="${this.dates[i]}" → nur[${i}]=${this.nur[i]}`);
      }
    }

    this.chartOptions = {
      series: [
        {
          name: this.name1,
          type: 'line',
          data: this.nur.map(n => (n === 0 ? null : n)), // Remplacer 0 par null
        },
        {
          name: this.name2,
          type: 'line',
          data: this.nur2.map(n => (n === 0 ? null : n)), // Remplacer 0 par null
        },
      ],
      chart: {
        type: 'area',
        stacked: false,
        height: 350,
        zoom: {
          enabled: false,
        },
      },
      dataLabels: {
        enabled: false,
      },
      colors: this.colors,
      markers: {
        size: 0,
      },
      annotations: this.seuil
        ? { // Inclure l'annotation uniquement si le seuil est défini
            yaxis: [
              {
                y: this.seuil,
                borderColor: '#FF0000',
                label: {
                  text: 'Objectif',
                  style: {
                    color: '#FF0000',
                    background: '#fff',
                  },
                },
                strokeDashArray: 5,
              },
            ],
          }
        : undefined, // Pas d'annotation si le seuil est absent
      yaxis: {
        title: {
          text: 'Valeur NUR',
        },
        min: 0,
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
      },
      xaxis: {
        categories: this.dates,
        title: {
          text: this.xlabel,
        },
        labels: {
          rotate: -90,
          style: {
            fontSize: '10px',
          },
        },
      },
      responsive: [
        {
          breakpoint: 768,
          options: {
            chart: {
              height: 300, // Hauteur ajustée pour les petits écrans
            },
          },
        },
        {
          breakpoint: 480,
          options: {
            chart: {
              height: 250, // Hauteur encore plus petite pour les très petits écrans
            },
          },
        },
      ],
      title: {
        text: this.title,
        align: 'center',
      },
      tooltip: {
        shared: true,
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        offsetX: -10,
      },
    };
  }
  


}
