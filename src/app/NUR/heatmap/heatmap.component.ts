import { Component, OnInit, ViewChild } from '@angular/core';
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
import { HeatmapDataService } from '../nurServices/heatmap-data-service';
import { CacheService } from 'src/app/services/cache.service';


export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  title: ApexTitleSubtitle;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  responsive: ApexResponsive[];
};

@Component({
  selector: 'app-heatmap',
  templateUrl: './heatmap.component.html',
  styles: [
    `
      .chart-container {
        position: relative;
        height: 40vh;
        width: 180vw;
        overflow: auto;
      }
    `
  ]
  
})
export class HeatmapComponent implements OnInit {
  @ViewChild("chart") chart!: ChartComponent;
  public chartOptions!: Partial<ChartOptions>;
  searching = false;
  ready = false;

  constructor(private heatmapService: HeatmapDataService, private cacheService: CacheService) {
    
    

   
  }
  ngOnInit(): void {
    this.fetchData()
    
  }

  
  private fetchData() {
    this.searching = true;
    const cacheKey = 'nurHeatmap';
    if (this.cacheService.has(cacheKey)) {
      const data:any = this.cacheService.get(cacheKey)?.value;
      const heatmapData = data.heatmapData
      this.buildChart(heatmapData);
      this.ready = true;
      this.searching = false;
      return;
    }  
    this.cacheService.cachedRequest(
      cacheKey,
      this.heatmapService.getHeatmapData(),
      5
    ).subscribe((heatmapData) => {
      heatmapData = heatmapData.heatmapData
      this.buildChart(heatmapData)
      
      this.ready = true;
      this.searching = false;
    });
  }
  buildChart(heatmapData:any){
    const transformedData = Object.entries(heatmapData as any[]).map(([date, values]) => {
      return {
        name: date,
        data: values.map((value:any, index:any) => ({
          x: `Heure ${index}`,
          y:  this.round(value)
        }))
      };
    });
    this.chartOptions = {
      series: transformedData,
      chart: {
        height: 350,
        type: "heatmap"
      },
      title: {
        text: "Heatmap - Données NUR"
      },
      plotOptions: {
        heatmap: {
          shadeIntensity: 0.5,
          colorScale: {
            ranges: [
              {
                from: 0,
                to: 1.5,
                color: "#00A100",
                name: "Bon"
              },
              {
                from: 1.5,
                to: 1.78,
                color: "#f5b041",
                name: "Raisonable"
              },
              {
                from: 1.78,
                to: 100,
                color: "#FF0000",
                name: "Critique"
              }
            ]
          }
        }
      },
      dataLabels: {
        enabled: false
      },
      responsive: [
        {
          breakpoint: 768,
          options: {
            chart: {
              height: 300 // Hauteur ajustée pour les petits écrans
            }
          }
        },
        {
          breakpoint: 480,
          options: {
            chart: {
              height: 250 // Hauteur encore plus petite pour les très petits écrans
            }
          }
        }
      ],
      xaxis: {
        categories: this.generateHours(),
        labels: {
          rotate: -90, // Orientation verticale
          style: {
            fontSize: '12px', // Ajustez la taille si nécessaire
          
          }
        },
      },
      yaxis: {
        title: {
          text: "Dates"
        }
      }
    };
  }
  private generateHeatmapData(): ApexAxisChartSeries {
    const heatmapData:any[] = [];
    const dates = this.generateDates();

    // Simuler des données pour chaque date
    dates.forEach((date, index) => {
      const data = Array.from({ length: 24 }, () =>
        Math.floor(Math.random() * 40) // Simule une valeur entre 0 et 40
      );
      heatmapData.push({
        name: date,
        data: data
      });
    });

    return heatmapData as ApexAxisChartSeries;
  }

  /**
   * Générer les heures (0 à 23)
   */
  private generateHours(): string[] {
    return Array.from({ length: 24 }, (_, index) => `${index}:00`);
  }

  /**
   * Générer les 8 derniers jours
   */
  private generateDates(): string[] {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 8; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      dates.push(
        `${date.getFullYear()}-${(date.getMonth() + 1)
          .toString()
          .padStart(2, "0")}-${date
          .getDate()
          .toString()
          .padStart(2, "0")}`
      );
    }
    return dates;
  }
  round(n:number):number{
    return Math.round(n * 100) / 100;
  }


}
  

