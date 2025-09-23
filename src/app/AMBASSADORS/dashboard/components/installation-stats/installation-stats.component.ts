import { Component, Input, OnInit, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import { Installation5G } from '../../models/installation5g.model';
import { Ambassadeur } from '../../models/ambassadeur.model';
import {
  ApexChart,
  ApexAxisChartSeries,
  ApexXAxis,
  ApexYAxis,
  ApexDataLabels,
  ApexTooltip,
  ApexStroke,
  ApexGrid,
  ApexFill,
  ApexMarkers,
  ChartComponent
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  stroke: ApexStroke;
  tooltip: ApexTooltip;
  fill: ApexFill;
  markers: ApexMarkers;
  colors: string[];
};

@Component({
  selector: 'app-installation-stats',
  templateUrl: './installation-stats.component.html',
  styleUrls: ['./installation-stats.component.scss']
})
export class InstallationStatsComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() installations: Installation5G[] = [];
  @Input() ambassadors: Ambassadeur[] = [];

  selectedPeriod: 'day' | 'week' | 'month' | 'year' = 'day';
  selectedDate: Date = new Date();

  // Graphiques séparés par période
  dailyChartOptions: Partial<ChartOptions> = {};
  weeklyChartOptions: Partial<ChartOptions> = {};
  monthlyChartOptions: Partial<ChartOptions> = {};
  yearlyChartOptions: Partial<ChartOptions> = {};

  currentChartOptions: Partial<ChartOptions> = {};

  constructor() {
    this.initializeChartOptions();
  }

  ngOnInit(): void {
    this.updateChartData();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.updateChartData();
    }, 100);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['installations'] && this.installations.length > 0) {
      this.updateChartData();
    }
  }

  get totalInstallationsCount(): number {
    const filteredInstallations = this.getFilteredInstallations();
    return filteredInstallations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    ).length;
  }

  get totalInstallationsCountPrevious(): number {
    const filteredInstallations = this.getPreviousPeriodInstallations();
    return filteredInstallations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    ).length;
  }

  get installationsGrowth(): number {
    const current = this.totalInstallationsCount;
    const previous = this.totalInstallationsCountPrevious;
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  }

  private initializeChartOptions(): void {
    const baseOptions: Partial<ChartOptions> = {
      chart: {
        type: 'area',
        height: 350,
        zoom: {
          enabled: false
        },
        toolbar: {
          show: true,
          tools: {
            download: true,
            selection: false,
            zoom: false,
            zoomin: false,
            zoomout: false,
            pan: false,
            reset: false
          }
        }
      },
      dataLabels: {
        enabled: false
      },
      stroke: {
        curve: 'smooth',
        width: 3
      },
      grid: {
        show: true,
        borderColor: '#f1f1f1',
        strokeDashArray: 3
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.7,
          opacityTo: 0.3,
          stops: [0, 90, 100]
        }
      },
      tooltip: {
        theme: 'light',
        x: {
          format: 'dd/MM/yyyy HH:mm'
        }
      },
      markers: {
        size: 6,
        strokeWidth: 2,
        strokeColors: '#fff',
        hover: {
          size: 8
        }
      },
      colors: ['#2196F3', '#4CAF50']
    };

    this.dailyChartOptions = { ...baseOptions };
    this.weeklyChartOptions = { ...baseOptions };
    this.monthlyChartOptions = { ...baseOptions };
    this.yearlyChartOptions = { ...baseOptions };
  }

  private updateChartData(): void {
    switch (this.selectedPeriod) {
      case 'day':
        this.updateDailyChart();
        this.currentChartOptions = this.dailyChartOptions;
        break;
      case 'week':
        this.updateWeeklyChart();
        this.currentChartOptions = this.weeklyChartOptions;
        break;
      case 'month':
        this.updateMonthlyChart();
        this.currentChartOptions = this.monthlyChartOptions;
        break;
      case 'year':
        this.updateYearlyChart();
        this.currentChartOptions = this.yearlyChartOptions;
        break;
    }
  }

  private updateDailyChart(): void {
    const currentData = this.groupInstallationsByDay(this.selectedDate);
    const previousData = this.groupInstallationsByPreviousDay();

    this.dailyChartOptions = {
      ...this.dailyChartOptions,
      series: [
        {
          name: 'Période actuelle',
          data: currentData.map(item => ({
            x: item.date,
            y: item.count
          }))
        },
        {
          name: 'Période précédente',
          data: previousData.map(item => ({
            x: item.date,
            y: item.count
          }))
        }
      ],
      xaxis: {
        type: 'datetime',
        title: {
          text: 'Heure'
        },
        labels: {
          format: 'HH:mm'
        }
      },
      yaxis: {
        title: {
          text: 'Nombre d\'installations'
        }
      }
    };
  }

  private updateWeeklyChart(): void {
    const currentData = this.groupInstallationsByWeek(this.selectedDate);
    const previousData = this.groupInstallationsByPreviousWeek();

    this.weeklyChartOptions = {
      ...this.weeklyChartOptions,
      series: [
        {
          name: 'Semaine actuelle',
          data: currentData.map(item => ({
            x: item.date,
            y: item.count
          }))
        },
        {
          name: 'Semaine précédente',
          data: previousData.map(item => ({
            x: item.date,
            y: item.count
          }))
        }
      ],
      xaxis: {
        type: 'category',
        categories: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
        title: {
          text: 'Jour de la semaine'
        }
      },
      yaxis: {
        title: {
          text: 'Nombre d\'installations'
        }
      }
    };
  }

  private updateMonthlyChart(): void {
    const currentData = this.groupInstallationsByMonth(this.selectedDate);
    const previousData = this.groupInstallationsByPreviousMonth();

    this.monthlyChartOptions = {
      ...this.monthlyChartOptions,
      series: [
        {
          name: 'Mois actuel',
          data: currentData.map(item => ({
            x: item.date,
            y: item.count
          }))
        },
        {
          name: 'Mois précédent',
          data: previousData.map(item => ({
            x: item.date,
            y: item.count
          }))
        }
      ],
      xaxis: {
        type: 'datetime',
        title: {
          text: 'Date'
        },
        labels: {
          format: 'dd/MM'
        }
      },
      yaxis: {
        title: {
          text: 'Nombre d\'installations'
        }
      }
    };
  }

  private updateYearlyChart(): void {
    const currentData = this.groupInstallationsByYear(this.selectedDate);
    const previousData = this.groupInstallationsByPreviousYear();

    this.yearlyChartOptions = {
      ...this.yearlyChartOptions,
      series: [
        {
          name: 'Année actuelle',
          data: currentData.map(item => ({
            x: item.date,
            y: item.count
          }))
        },
        {
          name: 'Année précédente',
          data: previousData.map(item => ({
            x: item.date,
            y: item.count
          }))
        }
      ],
      xaxis: {
        type: 'category',
        categories: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
        title: {
          text: 'Mois'
        }
      },
      yaxis: {
        title: {
          text: 'Nombre d\'installations'
        }
      }
    };
  }

  private groupInstallationsByDay(targetDate: Date = new Date()): Array<{date: string, count: number}> {
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const eligibleInstallations = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= startOfDay && 
             installDate < endOfDay &&
             installation.eligibilite?.toLowerCase().includes('éligible') &&
             !installation.eligibilite?.toLowerCase().includes('non');
    });

    // Groupement par heure
    const hourlyData: { [hour: string]: number } = {};
    for (let hour = 0; hour < 24; hour++) {
      const hourStr = hour.toString().padStart(2, '0') + ':00';
      hourlyData[hourStr] = 0;
    }

    eligibleInstallations.forEach(installation => {
      const installDate = new Date(installation.dateInstallation);
      const hour = installDate.getHours().toString().padStart(2, '0') + ':00';
      hourlyData[hour]++;
    });

    return Object.entries(hourlyData).map(([hour, count]) => ({
      date: `${targetDate.toISOString().split('T')[0]}T${hour}:00.000Z`,
      count
    }));
  }

  private groupInstallationsByWeek(targetDate: Date = new Date()): Array<{date: string, count: number}> {
    const startOfWeek = new Date(targetDate.getTime() - (targetDate.getDay() * 24 * 60 * 60 * 1000));
    const endOfWeek = new Date(startOfWeek.getTime() + 7 * 24 * 60 * 60 * 1000);

    const eligibleInstallations = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= startOfWeek && 
             installDate < endOfWeek &&
             installation.eligibilite?.toLowerCase().includes('éligible') &&
             !installation.eligibilite?.toLowerCase().includes('non');
    });

    const dailyData: { [day: number]: number } = {};
    for (let day = 0; day < 7; day++) {
      dailyData[day] = 0;
    }

    eligibleInstallations.forEach(installation => {
      const installDate = new Date(installation.dateInstallation);
      const dayOfWeek = installDate.getDay();
      dailyData[dayOfWeek]++;
    });

    return Object.entries(dailyData).map(([day, count]) => ({
      date: day,
      count
    }));
  }

  private groupInstallationsByMonth(targetDate: Date = new Date()): Array<{date: string, count: number}> {
    const startOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const endOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);

    const eligibleInstallations = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= startOfMonth && 
             installDate <= endOfMonth &&
             installation.eligibilite?.toLowerCase().includes('éligible') &&
             !installation.eligibilite?.toLowerCase().includes('non');
    });

    const dailyData: { [date: string]: number } = {};
    const daysInMonth = endOfMonth.getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = new Date(targetDate.getFullYear(), targetDate.getMonth(), day).toISOString().split('T')[0];
      dailyData[dateStr] = 0;
    }

    eligibleInstallations.forEach(installation => {
      const installDate = new Date(installation.dateInstallation);
      const dateStr = installDate.toISOString().split('T')[0];
      if (dailyData.hasOwnProperty(dateStr)) {
        dailyData[dateStr]++;
      }
    });

    return Object.entries(dailyData).map(([date, count]) => ({
      date,
      count
    }));
  }

  private groupInstallationsByYear(targetDate: Date = new Date()): Array<{date: string, count: number}> {
    const startOfYear = new Date(targetDate.getFullYear(), 0, 1);
    const endOfYear = new Date(targetDate.getFullYear(), 11, 31);

    const eligibleInstallations = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= startOfYear && 
             installDate <= endOfYear &&
             installation.eligibilite?.toLowerCase().includes('éligible') &&
             !installation.eligibilite?.toLowerCase().includes('non');
    });

    const monthlyData: { [month: number]: number } = {};
    for (let month = 0; month < 12; month++) {
      monthlyData[month] = 0;
    }

    eligibleInstallations.forEach(installation => {
      const installDate = new Date(installation.dateInstallation);
      const month = installDate.getMonth();
      monthlyData[month]++;
    });

    return Object.entries(monthlyData).map(([month, count]) => ({
      date: month,
      count
    }));
  }

  // Méthodes pour les périodes précédentes
  private groupInstallationsByPreviousDay(): Array<{date: string, count: number}> {
    const previousDay = new Date(this.selectedDate.getTime() - 24 * 60 * 60 * 1000);
    return this.groupInstallationsByDay(previousDay);
  }

  private groupInstallationsByPreviousWeek(): Array<{date: string, count: number}> {
    const previousWeek = new Date(this.selectedDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    return this.groupInstallationsByWeek(previousWeek);
  }

  private groupInstallationsByPreviousMonth(): Array<{date: string, count: number}> {
    const previousMonth = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth() - 1, this.selectedDate.getDate());
    return this.groupInstallationsByMonth(previousMonth);
  }

  private groupInstallationsByPreviousYear(): Array<{date: string, count: number}> {
    const previousYear = new Date(this.selectedDate.getFullYear() - 1, this.selectedDate.getMonth(), this.selectedDate.getDate());
    return this.groupInstallationsByYear(previousYear);
  }

  private getFilteredInstallations(): Installation5G[] {
    switch (this.selectedPeriod) {
      case 'day':
        const startOfDay = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), this.selectedDate.getDate());
        const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
        return this.installations.filter(installation => {
          const installDate = new Date(installation.dateInstallation);
          return installDate >= startOfDay && installDate < endOfDay;
        });
      case 'week':
        const startOfWeek = new Date(this.selectedDate.getTime() - (this.selectedDate.getDay() * 24 * 60 * 60 * 1000));
        const endOfWeek = new Date(startOfWeek.getTime() + 7 * 24 * 60 * 60 * 1000);
        return this.installations.filter(installation => {
          const installDate = new Date(installation.dateInstallation);
          return installDate >= startOfWeek && installDate < endOfWeek;
        });
      case 'month':
        const startOfMonth = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), 1);
        const endOfMonth = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth() + 1, 0);
        return this.installations.filter(installation => {
          const installDate = new Date(installation.dateInstallation);
          return installDate >= startOfMonth && installDate <= endOfMonth;
        });
      case 'year':
        const startOfYear = new Date(this.selectedDate.getFullYear(), 0, 1);
        const endOfYear = new Date(this.selectedDate.getFullYear(), 11, 31);
        return this.installations.filter(installation => {
          const installDate = new Date(installation.dateInstallation);
          return installDate >= startOfYear && installDate <= endOfYear;
        });
      default:
        return this.installations;
    }
  }

  private getPreviousPeriodInstallations(): Installation5G[] {
    let startDate: Date;
    let endDate: Date;

    switch (this.selectedPeriod) {
      case 'day':
        startDate = new Date(this.selectedDate.getTime() - 24 * 60 * 60 * 1000);
        endDate = this.selectedDate;
        break;
      case 'week':
        startDate = new Date(this.selectedDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        endDate = new Date(this.selectedDate.getTime() - (this.selectedDate.getDay() * 24 * 60 * 60 * 1000));
        break;
      case 'month':
        startDate = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth() - 1, 1);
        endDate = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), 0);
        break;
      case 'year':
        startDate = new Date(this.selectedDate.getFullYear() - 1, 0, 1);
        endDate = new Date(this.selectedDate.getFullYear() - 1, 11, 31);
        break;
      default:
        return [];
    }

    return this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= startDate && installDate <= endDate;
    });
  }

  onPeriodChange(period: 'day' | 'week' | 'month' | 'year'): void {
    this.selectedPeriod = period;
    this.updateChartData();
  }

  onDateChange(date: Date): void {
    this.selectedDate = date;
    this.updateChartData();
  }
}