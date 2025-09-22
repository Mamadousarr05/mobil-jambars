import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { trigger, state, style, transition, animate, query, stagger } from '@angular/animations';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Installation5GService } from '../../services/installation5g.service';
import { AmbassadeurService } from '../../services/ambassadeur.service';
import { GeoService } from '../../services/geo.service';
import { Installation5G } from '../../models/installation5g.model';
import { Ambassadeur } from '../../models/ambassadeur.model';
import { Cell5G } from '../../models/installation5g.model';
import { environment } from '../../../../../environments/environment';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexYAxis,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexGrid,
  ApexStroke,
  ApexLegend,
  ApexTooltip,
  ApexFill,
  ApexPlotOptions
} from 'ng-apexcharts';

declare var mapboxgl: any;

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  stroke: ApexStroke;
  legend: ApexLegend;
  tooltip?: ApexTooltip;
  fill?: ApexFill;
  plotOptions?: ApexPlotOptions;
  colors?: string[];
};

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('400ms ease-out', style({ opacity: 1 }))
      ])
    ]),
    trigger('slideDown', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('slideInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px)' }),
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('slideInOut', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-20px)' }),
        animate('400ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ]),
    trigger('countUp', [
      transition(':increment', [
        style({ transform: 'scale(1.1)' }),
        animate('300ms ease-out', style({ transform: 'scale(1)' }))
      ])
    ])
  ]
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Statistiques KPIs
  totalInstallations: number = 0;
  eligibleInstallations: number = 0;
  nonEligibleInstallations: number = 0;
  installationsThisMonth: number = 0;
  installationsThisWeek: number = 0;
  installationsToday: number = 0;

  // Top 3 techniciens
  topTechnicians: Array<{
    ambassadorId: string;
    ambassadorName: string;
    department: string;
    installationsCount: number;
  }> = [];

  // Carte Mapbox
  map: any;
  installations: Installation5G[] = [];
  ambassadors: Ambassadeur[] = [];
  selectedMapFilter: string = 'all';
  mapViewType: string = 'markers'; // 'markers' ou 'heatmap'

  // Données cartographiques
  cells5G: Cell5G[] = [];
  totalMarkers: number = 0;
  currentZoom: number = 10;
  eligibleCount: number = 0;
  nonEligibleCount: number = 0;

  // Géolocalisation
  userLocation: { lat: number; lng: number } | null = null;
  userLocationMarker: any = null;
  isLocating: boolean = false;

  // Interface utilisateur
  selectedTabIndex: number = 0;
  selectedPeriod: 'day' | 'week' | 'month' | 'year' = 'day';
  legendExpanded: boolean = false;
  
  // Définition des périodes disponibles
  periodOptions: Array<{value: 'day' | 'week' | 'month' | 'year', label: string, icon: string}> = [
    {value: 'day', label: 'Jour', icon: 'today'}, 
    {value: 'week', label: 'Semaine', icon: 'date_range'}, 
    {value: 'month', label: 'Mois', icon: 'calendar_month'},
    {value: 'year', label: 'Année', icon: 'calendar_view_year'}
  ];

  // Configuration des graphiques ApexCharts
  filteredInstallations: Installation5G[] = [];
  dailyChartOptions: Partial<ChartOptions> = this.getDefaultChartOptions();
  weeklyChartOptions: Partial<ChartOptions> = this.getDefaultChartOptions();
  monthlyChartOptions: Partial<ChartOptions> = this.getDefaultChartOptions();
  yearlyChartOptions: Partial<ChartOptions> = this.getDefaultChartOptions();
  private isFirstLoad = true;

  // Métriques calculées en temps réel selon la période sélectionnée
  get totalInstallationsCount(): number {
    if (!this.installations.length) return 0;

    const today = new Date();
    let filteredByPeriod: Installation5G[] = [];

    switch (this.selectedPeriod) {
      case 'day':
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
        filteredByPeriod = this.installations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfDay && installationDate <= endOfDay;
        });
        break;

      case 'week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        filteredByPeriod = this.installations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfWeek && installationDate <= endOfWeek;
        });
        break;

      case 'month':
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);
        filteredByPeriod = this.installations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfMonth && installationDate <= endOfMonth;
        });
        break;

      case 'year':
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        const endOfYear = new Date(today.getFullYear(), 11, 31, 23, 59, 59);
        filteredByPeriod = this.installations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfYear && installationDate <= endOfYear;
        });
        break;

      default:
        filteredByPeriod = this.installations;
    }

    return filteredByPeriod.length;
  }

  get eligibleInstallationsCount(): number {
    if (!this.installations.length) return 0;

    const today = new Date();
    let eligibleInstallations: Installation5G[] = [];

    const baseEligibleInstallations = this.installations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    );

    switch (this.selectedPeriod) {
      case 'day':
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
        eligibleInstallations = baseEligibleInstallations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfDay && installationDate <= endOfDay;
        });
        break;

      case 'week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        eligibleInstallations = baseEligibleInstallations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfWeek && installationDate <= endOfWeek;
        });
        break;

      case 'month':
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);
        eligibleInstallations = baseEligibleInstallations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfMonth && installationDate <= endOfMonth;
        });
        break;

      case 'year':
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        const endOfYear = new Date(today.getFullYear(), 11, 31, 23, 59, 59);
        eligibleInstallations = baseEligibleInstallations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfYear && installationDate <= endOfYear;
        });
        break;

      default:
        eligibleInstallations = baseEligibleInstallations;
    }

    return eligibleInstallations.length;
  }

  get nonEligibleInstallationsCount(): number {
    return this.totalInstallationsCount - this.eligibleInstallationsCount;
  }

  // États de chargement
  showSkeletons: boolean = true;
  isLoading: boolean = false;
  isLoadingMap: boolean = false;
  isDataLoaded = {
    ambassadors: false,
    stats: false,
    installations: false
  };

  // Métriques d'analyse
  avgDaily: number = 0;
  maxPeak: number = 0;
  growth: number = 0;

  // Propriétés pour les tendances des métriques
  totalTrend: number = 0;
  eligibleTrend: number = 0;
  nonEligibleTrend: number = 0;

  private getDefaultChartOptions(): Partial<ChartOptions> {
    return {
      chart: {
        type: 'line',
        height: 300
      },
      series: [],
      xaxis: {
        categories: []
      },
      yaxis: {
        min: 0
      },
      stroke: {
        curve: 'smooth',
        width: 2
      },
      colors: ['#ff6700'],
      grid: {
        show: true
      },
      legend: {
        show: false
      },
      tooltip: {
        enabled: true
      },
      fill: {
        opacity: 1
      },
      plotOptions: {},
      dataLabels: {
        enabled: false
      }
    };
  }

  constructor(
    private installation5GService: Installation5GService,
    private ambassadeurService: AmbassadeurService,
    private geoService: GeoService
  ) {}

  ngOnInit(): void {
    // Simuler un chargement initial
    setTimeout(() => {
      this.loadInitialData();
    }, 1000);
  }

  private initializeChartOptions(): void {
    // Configuration simplifiée pour courbes visibles - Mode jour
    this.dailyChartOptions = {
      chart: {
        type: 'line',
        height: 350,
        zoom: { enabled: false },
        toolbar: { show: false },
        background: 'transparent',
        animations: {
          enabled: true,
          speed: 300
        }
      },
      stroke: {
        curve: 'smooth',
        width: [4, 3],
        dashArray: [0, 6]
      },
      xaxis: {
        type: 'category',
        categories: [],
        labels: {
          style: { 
            fontSize: '12px',
            colors: '#374151',
            fontWeight: 500
          }
        },
        axisBorder: {
          show: true,
          color: '#e5e7eb'
        },
        axisTicks: {
          show: false
        }
      },
      yaxis: {
        min: 0,
        labels: {
          style: {
            fontSize: '12px',
            colors: '#374151',
            fontWeight: 500
          }
        },
        axisBorder: {
          show: true,
          color: '#e5e7eb'
        }
      },
      grid: {
        show: true,
        borderColor: '#f3f4f6',
        strokeDashArray: 1,
        xaxis: {
          lines: {
            show: true
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        }
      },
      legend: {
        show: false
      },
      tooltip: {
        shared: true,
        intersect: false,
        theme: 'light'
      },
      colors: ['#ff6b35', '#9ca3af'],
      series: [],
      dataLabels: {
        enabled: false
      }
    };

    // Configuration simplifiée pour courbes visibles - Mode semaine
    this.weeklyChartOptions = {
      chart: {
        type: 'line',
        height: 350,
        zoom: { enabled: false },
        toolbar: { show: false },
        background: 'transparent',
        animations: {
          enabled: true,
          speed: 300
        }
      },
      stroke: {
        curve: 'smooth',
        width: [4, 3],
        dashArray: [0, 6]
      },
      xaxis: {
        type: 'category',
        categories: [],
        labels: {
          style: { 
            fontSize: '12px',
            colors: '#374151',
            fontWeight: 500
          }
        },
        axisBorder: {
          show: true,
          color: '#e5e7eb'
        },
        axisTicks: {
          show: false
        }
      },
      yaxis: {
        min: 0,
        labels: {
          style: {
            fontSize: '12px',
            colors: '#374151',
            fontWeight: 500
          }
        },
        axisBorder: {
          show: true,
          color: '#e5e7eb'
        }
      },
      colors: ['#ff6b35', '#9ca3af'],
      fill: {
        opacity: 1
      },
      grid: {
        show: true,
        borderColor: '#f3f4f6',
        strokeDashArray: 1,
        xaxis: {
          lines: {
            show: true
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        }
      },
      legend: {
        show: false
      },
      tooltip: {
        shared: true,
        intersect: false,
        theme: 'light'
      },
      dataLabels: {
        enabled: false
      },
      series: []
    };

    // Configuration simplifiée pour courbes visibles - Mode mois
    this.monthlyChartOptions = {
      chart: {
        type: 'line',
        height: 350,
        zoom: { enabled: false },
        toolbar: { show: false },
        background: 'transparent',
        animations: {
          enabled: true,
          speed: 300
        }
      },
      stroke: {
        curve: 'smooth',
        width: [4, 3],
        dashArray: [0, 6]
      },
      xaxis: {
        type: 'category',
        categories: [],
        labels: {
          style: { 
            fontSize: '12px',
            colors: '#374151',
            fontWeight: 500
          }
        },
        axisBorder: {
          show: true,
          color: '#e5e7eb'
        },
        axisTicks: {
          show: false
        }
      },
      yaxis: {
        min: 0,
        labels: {
          style: {
            fontSize: '12px',
            colors: '#374151',
            fontWeight: 500
          }
        },
        axisBorder: {
          show: true,
          color: '#e5e7eb'
        }
      },
      grid: {
        show: true,
        borderColor: '#f3f4f6',
        strokeDashArray: 1,
        xaxis: {
          lines: {
            show: true
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        }
      },
      legend: {
        show: false
      },
      tooltip: {
        shared: true,
        intersect: false,
        theme: 'light'
      },
      colors: ['#ff6b35', '#9ca3af'],
      series: [],
      dataLabels: {
        enabled: false
      }
    };

    // Configuration simplifiée pour courbes visibles - Mode année  
    this.yearlyChartOptions = {
      chart: {
        type: 'line',
        height: 350,
        zoom: { enabled: false },
        toolbar: { show: false },
        background: 'transparent',
        animations: {
          enabled: true,
          speed: 300
        }
      },
      stroke: {
        curve: 'smooth',
        width: [4, 3],
        dashArray: [0, 6]
      },
      xaxis: {
        type: 'category',
        categories: [],
        labels: {
          style: { 
            fontSize: '12px',
            colors: '#374151',
            fontWeight: 500
          }
        },
        axisBorder: {
          show: true,
          color: '#e5e7eb'
        },
        axisTicks: {
          show: false
        }
      },
      yaxis: {
        min: 0,
        labels: {
          style: {
            fontSize: '12px',
            colors: '#374151',
            fontWeight: 500
          }
        },
        axisBorder: {
          show: true,
          color: '#e5e7eb'
        }
      },
      grid: {
        show: true,
        borderColor: '#f3f4f6',
        strokeDashArray: 1,
        xaxis: {
          lines: {
            show: true
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        }
      },
      legend: {
        show: false
      },
      tooltip: {
        shared: true,
        intersect: false,
        theme: 'light'
      },
      colors: ['#ff6b35', '#9ca3af'],
      series: [],
      dataLabels: {
        enabled: false
      }
    };
  }

  private filterInstallationsByPeriod(): void {
    const eligibleInstallations = this.installations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    );

    const today = new Date();

    switch (this.selectedPeriod) {
      case 'day':
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

        this.filteredInstallations = eligibleInstallations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfDay && installationDate <= endOfDay;
        });
        break;

      case 'week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        this.filteredInstallations = eligibleInstallations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfWeek && installationDate <= endOfWeek;
        });
        break;

      case 'month':
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

        this.filteredInstallations = eligibleInstallations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfMonth && installationDate <= endOfMonth;
        });
        break;

      case 'year':
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        const endOfYear = new Date(today.getFullYear(), 11, 31, 23, 59, 59);

        this.filteredInstallations = eligibleInstallations.filter(installation => {
          const installationDate = new Date(installation.dateInstallation);
          return installationDate >= startOfYear && installationDate <= endOfYear;
        });
        break;
    }
  }

  private groupInstallationsByDay(targetDate: Date = new Date()): Array<{date: string, count: number}> {
    const grouped: {[key: string]: number} = {};

    if (this.selectedPeriod === 'day') {
      const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 0, 0, 0);
      const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59);

      const dayInstallations = this.installations.filter(installation => {
        const installDate = new Date(installation.dateInstallation);
        return installDate >= startOfDay && installDate <= endOfDay &&
               installation.eligibilite?.toLowerCase().includes('éligible') &&
               !installation.eligibilite?.toLowerCase().includes('non');
      });

      dayInstallations.forEach(installation => {
        const date = new Date(installation.dateInstallation);
        const hour = date.getHours();
        const hourKey = `${String(hour).padStart(2, '0')}h`;
        grouped[hourKey] = (grouped[hourKey] || 0) + 1;
      });

      const hours = [];
      for (let i = 0; i < 24; i++) {
        const hourKey = `${String(i).padStart(2, '0')}h`;
        hours.push({ date: hourKey, count: grouped[hourKey] || 0 });
      }
      return hours;

    } else {
      this.filteredInstallations.forEach(installation => {
        const date = new Date(installation.dateInstallation).toISOString().split('T')[0];
        grouped[date] = (grouped[date] || 0) + 1;
      });
      return Object.entries(grouped)
        .map(([date, count]) => ({ date, count: count as number }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }
  }

  private groupInstallationsByWeek(targetDate: Date = new Date()): Array<{date: string, count: number}> {
    const grouped: {[key: string]: number} = {};

    if (this.selectedPeriod === 'week') {
      const joursSemaine = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

      const startOfWeek = new Date(targetDate);
      startOfWeek.setDate(targetDate.getDate() - targetDate.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      const weekInstallations = this.installations.filter(installation => {
        const installDate = new Date(installation.dateInstallation);
        return installDate >= startOfWeek && installDate <= endOfWeek &&
               installation.eligibilite?.toLowerCase().includes('éligible') &&
               !installation.eligibilite?.toLowerCase().includes('non');
      });

      weekInstallations.forEach(installation => {
        const date = new Date(installation.dateInstallation);
        const jourSemaine = joursSemaine[date.getDay()];
        grouped[jourSemaine] = (grouped[jourSemaine] || 0) + 1;
      });

      const jours = [];
      for (let i = 0; i < 7; i++) {
        const jourSemaine = joursSemaine[i];
        jours.push({ date: jourSemaine, count: grouped[jourSemaine] || 0 });
      }
      return jours;

    } else {
      this.filteredInstallations.forEach(installation => {
        const date = new Date(installation.dateInstallation);
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        const weekKey = weekStart.toISOString().split('T')[0];
        grouped[weekKey] = (grouped[weekKey] || 0) + 1;
      });
      return Object.entries(grouped)
        .map(([date, count]) => ({ date, count: count as number }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }
  }

  private groupInstallationsByMonth(date: Date = new Date()): Array<{date: string, count: number}> {
    const grouped: {[key: string]: number} = {};

    if (this.selectedPeriod === 'month') {
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

      const monthInstallations = this.installations.filter(installation => {
        const installDate = new Date(installation.dateInstallation);
        return installDate >= startOfMonth && installDate <= endOfMonth &&
               installation.eligibilite?.toLowerCase().includes('éligible') &&
               !installation.eligibilite?.toLowerCase().includes('non');
      });

      monthInstallations.forEach(installation => {
        const installDate = new Date(installation.dateInstallation);
        const jour = installDate.getDate();
        const jourKey = jour.toString();
        grouped[jourKey] = (grouped[jourKey] || 0) + 1;
      });

      const jours = [];
      const joursDansMois = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

      for (let i = 1; i <= joursDansMois; i++) {
        const jourKey = i.toString();
        jours.push({ date: jourKey, count: grouped[jourKey] || 0 });
      }
      return jours;

    } else {
      this.filteredInstallations.forEach(installation => {
        const date = new Date(installation.dateInstallation);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
        grouped[monthKey] = (grouped[monthKey] || 0) + 1;
      });
      return Object.entries(grouped)
        .map(([date, count]) => ({ date, count: count as number }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }
  }

  private groupInstallationsByYear(targetDate: Date = new Date()): Array<{date: string, count: number}> {
    const grouped: {[key: string]: number} = {};

    if (this.selectedPeriod === 'year') {
      const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                   'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

      const startOfYear = new Date(targetDate.getFullYear(), 0, 1);
      const endOfYear = new Date(targetDate.getFullYear(), 11, 31, 23, 59, 59);

      const yearInstallations = this.installations.filter(installation => {
        const installDate = new Date(installation.dateInstallation);
        return installDate >= startOfYear && installDate <= endOfYear &&
               installation.eligibilite?.toLowerCase().includes('éligible') &&
               !installation.eligibilite?.toLowerCase().includes('non');
      });

      yearInstallations.forEach(installation => {
        const date = new Date(installation.dateInstallation);
        const moisIndex = date.getMonth();
        const moisNom = mois[moisIndex];
        grouped[moisNom] = (grouped[moisNom] || 0) + 1;
      });

      const moisArray = [];
      for (let i = 0; i < 12; i++) {
        const moisNom = mois[i];
        moisArray.push({ date: moisNom, count: grouped[moisNom] || 0 });
      }
      return moisArray;

    } else {
      this.filteredInstallations.forEach(installation => {
        const date = new Date(installation.dateInstallation);
        const yearKey = `${date.getFullYear()}-01-01`;
        grouped[yearKey] = (grouped[yearKey] || 0) + 1;
      });
      return Object.entries(grouped)
        .map(([date, count]) => ({ date, count: count as number }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }
  }

  private groupInstallationsByPreviousDay(): Array<{date: string, count: number}> {
    const today = new Date();
    const previousDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    return this.groupInstallationsByDay(previousDay);
  }

  private groupInstallationsByPreviousWeek(): Array<{date: string, count: number}> {
    const today = new Date();
    const previousWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7);
    return this.groupInstallationsByWeek(previousWeek);
  }

  private groupInstallationsByPreviousMonth(): Array<{date: string, count: number}> {
    const today = new Date();
    const previousMonth = new Date(today.getFullYear(), today.getMonth() - 1);
    return this.groupInstallationsByMonth(previousMonth);
  }

  private updateCharts(): void {
    if (!this.installations || this.installations.length === 0) {
      return;
    }

    setTimeout(() => this.updateDailyChart(), 10);
    setTimeout(() => this.updateWeeklyChart(), 20);
    setTimeout(() => this.updateMonthlyChart(), 30);
    setTimeout(() => this.updateYearlyChart(), 40);
  }

  private updateDailyChart(): void {
    const currentDayData = this.groupInstallationsByDay();
    const previousDayData = this.groupInstallationsByPreviousDay();

    if (this.selectedPeriod === 'day') {
      this.dailyChartOptions.series = [
        {
          name: 'Aujourd\'hui',
          data: currentDayData.map(item => item.count),
          color: '#ff6700'
        },
        {
          name: 'Hier',
          data: previousDayData.map(item => item.count),
          color: '#ffab40'
        }
      ];

      this.dailyChartOptions.xaxis = {
        ...this.dailyChartOptions.xaxis,
        type: 'category',
        categories: currentDayData.map(item => item.date),
        title: { text: 'Heures' }
      };

    } else {
      this.dailyChartOptions.series = [{
        name: 'Installations',
        data: currentDayData.map(item => ({
          x: new Date(item.date).getTime(),
          y: item.count
        })),
        color: '#ff6700'
      }];

      this.dailyChartOptions.xaxis = {
        ...this.dailyChartOptions.xaxis,
        type: 'datetime',
        title: { text: 'Date' }
      };
    }
  }

  private updateWeeklyChart(): void {
    const currentWeekData = this.groupInstallationsByWeek();
    const previousWeekData = this.groupInstallationsByPreviousWeek();

    if (this.selectedPeriod === 'week') {
      this.weeklyChartOptions.series = [
        {
          name: 'Semaine actuelle',
          data: currentWeekData.map(item => item.count),
          color: '#ff6700'
        },
        {
          name: 'Semaine précédente',
          data: previousWeekData.map(item => item.count),
          color: '#ff9800'
        }
      ];

      this.weeklyChartOptions.xaxis = {
        ...this.weeklyChartOptions.xaxis,
        type: 'category',
        categories: currentWeekData.map(item => item.date),
        title: { text: 'Jours de la semaine' }
      };

    } else {
      this.weeklyChartOptions.series = [{
        name: 'Installations',
        data: currentWeekData.map(item => ({
          x: new Date(item.date).getTime(),
          y: item.count
        })),
        color: '#ff6700'
      }];

      this.weeklyChartOptions.xaxis = {
        ...this.weeklyChartOptions.xaxis,
        type: 'datetime',
        title: { text: 'Semaines' }
      };
    }
  }

  private updateMonthlyChart(): void {
    const currentMonthData = this.groupInstallationsByMonth();
    const previousMonthData = this.groupInstallationsByPreviousMonth();

    if (this.selectedPeriod === 'month') {
      this.monthlyChartOptions.series = [
        {
          name: 'Mois actuel',
          data: currentMonthData.map(item => item.count),
          color: '#ff6700'
        },
        {
          name: 'Mois précédent',
          data: previousMonthData.map(item => item.count),
          color: '#ffab40'
        }
      ];

      this.monthlyChartOptions.xaxis = {
        ...this.monthlyChartOptions.xaxis,
        type: 'category',
        categories: currentMonthData.map(item => item.date),
        title: { text: 'Jours du mois' }
      };

    } else {
      this.monthlyChartOptions.series = [{
        name: 'Installations',
        data: currentMonthData.map(item => ({
          x: new Date(item.date).getTime(),
          y: item.count
        })),
        color: '#ff6700'
      }];

      this.monthlyChartOptions.xaxis = {
        ...this.monthlyChartOptions.xaxis,
        type: 'datetime',
        title: { text: 'Mois' }
      };
    }
  }

  private updateYearlyChart(): void {
    const currentYearData = this.groupInstallationsByYear();

    if (this.selectedPeriod === 'year') {
      this.yearlyChartOptions.series = [
        {
          name: 'Année actuelle',
          data: currentYearData.map(item => item.count),
          color: '#ff6700'
        }
      ];

      this.yearlyChartOptions.xaxis = {
        ...this.yearlyChartOptions.xaxis,
        type: 'category',
        categories: currentYearData.map(item => item.date),
        title: { text: 'Mois de l\'année' }
      };

    } else {
      this.yearlyChartOptions.series = [{
        name: 'Installations',
        data: currentYearData.map(item => ({
          x: new Date(item.date).getTime(),
          y: item.count
        })),
        color: '#ff6700'
      }];

      this.yearlyChartOptions.xaxis = {
        ...this.yearlyChartOptions.xaxis,
        type: 'datetime',
        title: { text: 'Années' }
      };
    }
  }

  ngAfterViewInit(): void {
    this.initializeMap();
    this.getUserLocation();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.map) {
      this.map.remove();
    }
  }

  private loadInitialData(): void {
    forkJoin({
      installations: this.installation5GService.getInstallations5G(),
      ambassadors: this.ambassadeurService.getAmbassadors(),
      cells5G: this.geoService.getCells5G()
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (data) => {
        this.installations = data.installations;
        this.ambassadors = data.ambassadors;
        this.cells5G = data.cells5G;
        
        this.calculateStatistics();
        this.calculateTopTechnicians();
        this.calculateAnalysisMetrics();
        this.updateMapMarkers();
        
        this.filterInstallationsByPeriod();
        this.initializeChartOptions();
        
        setTimeout(() => {
          this.updateCharts();
          this.updateMetrics();
        }, 200);
        
        this.isDataLoaded.installations = true;
        this.isDataLoaded.ambassadors = true;
        this.isDataLoaded.stats = true;
        this.showSkeletons = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données:', error);
        this.showSkeletons = false;
      }
    });
  }


  private calculateStatistics(): void {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeekStart = new Date(today.getTime() - (today.getDay() * 24 * 60 * 60 * 1000));
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    this.totalInstallations = this.installations.length;
    
    this.eligibleInstallations = this.installations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    ).length;
    
    this.nonEligibleInstallations = this.totalInstallations - this.eligibleInstallations;
    this.eligibleCount = this.eligibleInstallations;
    this.nonEligibleCount = this.nonEligibleInstallations;
    this.totalMarkers = this.totalInstallations;

    this.installationsToday = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= today;
    }).length;

    this.installationsThisWeek = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= thisWeekStart;
    }).length;

    this.installationsThisMonth = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= thisMonthStart;
    }).length;
  }

  private calculateAnalysisMetrics(): void {
    // Calculer la moyenne quotidienne
    const totalDays = 30; // Derniers 30 jours
    this.avgDaily = this.installationsThisMonth / totalDays;
    
    // Trouver le pic maximum (simulation)
    this.maxPeak = Math.max(...this.installations.map(i => i.download || 0));
    
    // Calculer la croissance (simulation)
    const lastMonthInstallations = Math.floor(this.installationsThisMonth * 0.8);
    this.growth = ((this.installationsThisMonth - lastMonthInstallations) / lastMonthInstallations) * 100;
  }

  private calculateTopTechnicians(): void {
    const eligibleInstallations = this.installations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    );

    const technicianStats = new Map<string, {
      ambassadorId: string;
      ambassadorName: string;
      department: string;
      installationsCount: number;
    }>();

    eligibleInstallations.forEach(installation => {
      const ambassador = this.ambassadors.find(a => a.id === installation.ambassadorId);
      if (ambassador) {
        const key = installation.ambassadorId;
        if (technicianStats.has(key)) {
          technicianStats.get(key)!.installationsCount++;
        } else {
          technicianStats.set(key, {
            ambassadorId: installation.ambassadorId,
            ambassadorName: `${ambassador.firstName} ${ambassador.lastName}`,
            department: ambassador.department,
            installationsCount: 1
          });
        }
      }
    });

    this.topTechnicians = Array.from(technicianStats.values())
      .sort((a, b) => b.installationsCount - a.installationsCount)
      .slice(0, 3);
  }

  private initializeMap(): void {
    if (typeof mapboxgl === 'undefined') {
      console.error('Mapbox GL JS not loaded');
      return;
    }

    this.isLoadingMap = true;
    
    setTimeout(() => {
      mapboxgl.accessToken = environment.mapboxToken || 'your-mapbox-token-here';

      this.map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [-17.4441, 14.6928], // Dakar, Sénégal
        zoom: 10
      });

      this.map.on('load', () => {
        this.updateMapMarkers();
        this.isLoadingMap = false;
      });
      
      this.map.on('zoom', () => {
        this.currentZoom = this.map.getZoom();
      });
    }, 1000);
  }

  private updateMapMarkers(): void {
    if (!this.map || !this.installations.length) return;

    // Effacer les marqueurs existants
    if (this.map.getLayer('installations')) {
      this.map.removeLayer('installations');
      this.map.removeSource('installations');
    }

    const filteredInstallations = this.getFilteredInstallations();

    if (this.mapViewType === 'markers') {
      this.addMarkersToMap(filteredInstallations);
    } else {
      this.addHeatmapToMap(filteredInstallations);
    }
  }

  private getFilteredInstallations(): Installation5G[] {
    switch (this.selectedMapFilter) {
      case 'eligible':
        return this.installations.filter(installation =>
          installation.eligibilite?.toLowerCase().includes('éligible') &&
          !installation.eligibilite?.toLowerCase().includes('non')
        );
      case 'non-eligible':
        return this.installations.filter(installation =>
          installation.eligibilite?.toLowerCase().includes('non')
        );
      default:
        return this.installations;
    }
  }

  private addMarkersToMap(installations: Installation5G[]): void {
    installations.forEach(installation => {
      const isEligible = installation.eligibilite?.toLowerCase().includes('éligible') &&
        !installation.eligibilite?.toLowerCase().includes('non');
      
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
        `<div class="map-popup">
          <h3>Installation 5G</h3>
          <p><strong>Client:</strong> ${installation.nomClient} ${installation.prenomClient}</p>
          <p><strong>Éligibilité:</strong> ${installation.eligibilite}</p>
          <p><strong>Download:</strong> ${installation.download} Mbps</p>
          <p><strong>Upload:</strong> ${installation.upload} Mbps</p>
          <p><strong>Date:</strong> ${new Date(installation.dateInstallation).toLocaleDateString()}</p>
        </div>`
      );

      const marker = new mapboxgl.Marker({
        color: isEligible ? '#4CAF50' : '#F44336'
      })
        .setLngLat([installation.longitude, installation.latitude])
        .setPopup(popup)
        .addTo(this.map);
    });
  }

  private addHeatmapToMap(installations: Installation5G[]): void {
    const features = installations.map(installation => ({
      type: 'Feature',
      properties: {
        id: installation.id,
        download: installation.download
      },
      geometry: {
        type: 'Point',
        coordinates: [installation.longitude, installation.latitude]
      }
    }));

    this.map.addSource('installations', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: features
      }
    });

    this.map.addLayer({
      id: 'installations',
      type: 'heatmap',
      source: 'installations',
      maxzoom: 15,
      paint: {
        'heatmap-weight': {
          property: 'download',
          type: 'exponential',
          stops: [
            [0, 0],
            [100, 1]
          ]
        },
        'heatmap-intensity': {
          stops: [
            [11, 1],
            [15, 3]
          ]
        },
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0, 'rgba(33,102,172,0)',
          0.2, 'rgb(103,169,207)',
          0.4, 'rgb(209,229,240)',
          0.6, 'rgb(253,219,199)',
          0.8, 'rgb(239,138,98)',
          1, 'rgb(178,24,43)'
        ],
        'heatmap-radius': {
          stops: [
            [11, 15],
            [15, 20]
          ]
        }
      }
    });
  }

  getUserLocation(): void {
    if (navigator.geolocation && !this.isLocating) {
      this.isLocating = true;
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          this.addUserLocationMarker();
          this.isLocating = false;
        },
        (error) => {
          console.error('Erreur de géolocalisation:', error);
          this.isLocating = false;
        }
      );
    }
  }

  private addUserLocationMarker(): void {
    if (!this.map || !this.userLocation) return;

    if (this.userLocationMarker) {
      this.userLocationMarker.remove();
    }

    this.userLocationMarker = new mapboxgl.Marker({
      color: '#007AFF'
    })
      .setLngLat([this.userLocation.lng, this.userLocation.lat])
      .setPopup(new mapboxgl.Popup().setHTML('<h3>Votre position</h3>'))
      .addTo(this.map);

    this.map.flyTo({
      center: [this.userLocation.lng, this.userLocation.lat],
      zoom: 12
    });
  }

  onMapFilterChange(filter: string): void {
    this.selectedMapFilter = filter;
    this.updateMapMarkers();
  }

  onMapViewTypeChange(viewType: string): void {
    this.mapViewType = viewType;
    this.updateMapMarkers();
  }

  onTabChange(index: number): void {
    this.selectedTabIndex = index;
  }

  onPeriodChange(period: 'day' | 'week' | 'month' | 'year'): void {
    this.selectedPeriod = period;
    this.filterInstallationsByPeriod();

    this.initializeChartOptions();

    setTimeout(() => {
      this.updateCharts();
    }, 50);
    
    this.isLoading = true;
    
    setTimeout(() => {
      this.calculateAnalysisMetrics();
      this.updateMetrics();
      this.isLoading = false;
    }, 1000);
  }

  viewFullRanking(): void {
    // Navigation vers la page complète du classement
    console.log('Navigation vers le classement complet');
  }

  refreshData(): void {
    this.showSkeletons = true;
    this.isDataLoaded = {
      ambassadors: false,
      stats: false,
      installations: false
    };
    this.loadInitialData();
  }

  // Calculs de pourcentages
  getEligiblePercentage(): number {
    if (this.totalInstallationsCount === 0) return 0;
    return (this.eligibleInstallationsCount / this.totalInstallationsCount) * 100;
  }

  getNonEligiblePercentage(): number {
    if (this.totalInstallationsCount === 0) return 0;
    return (this.nonEligibleInstallationsCount / this.totalInstallationsCount) * 100;
  }

  // Libellés dynamiques selon la période
  getPeriodLabel(): string {
    const today = new Date();

    switch (this.selectedPeriod) {
      case 'day':
        return `Aujourd'hui (${today.toLocaleDateString('fr-FR')})`;
      
      case 'week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        return `Cette semaine (${startOfWeek.toLocaleDateString('fr-FR')} - ${endOfWeek.toLocaleDateString('fr-FR')})`;
      
      case 'month':
        return `Ce mois (${today.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })})`;
      
      case 'year':
        return `Cette année (${today.getFullYear()})`;
      
      default:
        return 'Période sélectionnée';
    }
  }

  // Calcul des tendances par rapport à la période précédente
  private calculateTrends(): void {
    const previousPeriodData = this.getPreviousPeriodData();

    // Calculer la tendance du total
    if (previousPeriodData.total > 0) {
      this.totalTrend = ((this.totalInstallationsCount - previousPeriodData.total) / previousPeriodData.total) * 100;
    } else {
      this.totalTrend = this.totalInstallationsCount > 0 ? 100 : 0;
    }

    // Calculer la tendance des éligibles
    if (previousPeriodData.eligible > 0) {
      this.eligibleTrend = ((this.eligibleInstallationsCount - previousPeriodData.eligible) / previousPeriodData.eligible) * 100;
    } else {
      this.eligibleTrend = this.eligibleInstallationsCount > 0 ? 100 : 0;
    }

    // Calculer la tendance des non éligibles
    if (previousPeriodData.nonEligible > 0) {
      this.nonEligibleTrend = ((this.nonEligibleInstallationsCount - previousPeriodData.nonEligible) / previousPeriodData.nonEligible) * 100;
    } else {
      this.nonEligibleTrend = this.nonEligibleInstallationsCount > 0 ? 100 : 0;
    }
  }

  // Récupération des données de la période précédente
  private getPreviousPeriodData(): {total: number, eligible: number, nonEligible: number} {
    const today = new Date();
    let startDate: Date;
    let endDate: Date;

    switch (this.selectedPeriod) {
      case 'day':
        // Jour précédent
        startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 0, 0, 0);
        endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 23, 59, 59);
        break;

      case 'week':
        // Semaine précédente
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay() - 7);
        startOfWeek.setHours(0, 0, 0, 0);
        startDate = startOfWeek;

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        endDate = endOfWeek;
        break;

      case 'month':
        // Mois précédent
        startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        endDate = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59);
        break;

      case 'year':
        // Année précédente
        startDate = new Date(today.getFullYear() - 1, 0, 1);
        endDate = new Date(today.getFullYear() - 1, 11, 31, 23, 59, 59);
        break;

      default:
        return {total: 0, eligible: 0, nonEligible: 0};
    }

    // Filtrer les installations de la période précédente
    const previousInstallations = this.installations.filter(installation => {
      const installationDate = new Date(installation.dateInstallation);
      return installationDate >= startDate && installationDate <= endDate;
    });

    const previousEligible = previousInstallations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    );

    return {
      total: previousInstallations.length,
      eligible: previousEligible.length,
      nonEligible: previousInstallations.length - previousEligible.length
    };
  }

  // Mise à jour des métriques
  private updateMetrics(): void {
    this.calculateTrends();
  }
}