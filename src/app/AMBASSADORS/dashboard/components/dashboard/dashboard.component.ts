import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { trigger, state, style, transition, animate, query, stagger } from '@angular/animations';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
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
declare var topojson: any;

// Interfaces pour les nouvelles données cartographiques
interface MapInstallation extends Installation5G {
  markerColor: string;
  markerIcon: string;
  popupContent: string;
  clusterGroup: 'eligible' | 'non-eligible';
}

interface EligibiliteFibre {
  taux_penetration: number;
  commune: string;
  total_eql: number;
  brin_occupe: number;
  menage: number;
  geometry?: any;
}

interface CommuneFeature {
  type: 'Feature';
  properties: {
    nom: string;
    code_insee: string;
    departement: string;
    region: string;
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
}

interface MarkerData {
  marker: any;
  installation: MapInstallation;
  popup: any;
}

interface CellMarkerData {
  marker: any;
  cell: Cell5G;
  popup: any;
}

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
  selectedMapFilter: string = 'eligible';
  mapViewType: string = 'heatmap'; // 'markers' ou 'heatmap'

  // Données cartographiques
  cells5G: Cell5G[] = [];
  eligibiliteFibre: EligibiliteFibre[] = [];
  communesGeo: any;
  totalMarkers: number = 0;
  currentZoom: number = 10;
  eligibleCount: number = 0;
  nonEligibleCount: number = 0;
  
  // Marqueurs et couches de carte
  installationMarkers: MarkerData[] = [];
  cellMarkers: CellMarkerData[] = [];
  currentFiberPopup: any = null;
  
  // États de chargement spécifiques
  isLoadingCells: boolean = false;
  isLoadingEligibilite: boolean = false;
  isLoadingCommunes: boolean = false;
  
  // Contrôles de couches
  showCells: boolean = false;
  showCommunes: boolean = false;
  showFiber: boolean = false;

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
    {value: 'year', label: 'Année', icon: 'event'}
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
    private geoService: GeoService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    console.log('Dashboard ngOnInit - selectedTabIndex:', this.selectedTabIndex);

    // Initialiser les graphiques avec des configurations vides
    this.initializeChartOptions();

    // Désactiver les skeletons plus rapidement pour mobile
    setTimeout(() => {
      this.showSkeletons = false;
    }, 500);

    // Charger les données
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

    // Vérifier que nous avons des installations
    if (!this.installations || this.installations.length === 0) {
      // Retourner des données par défaut pour éviter les erreurs
      if (this.selectedPeriod === 'day') {
        const hours = [];
        for (let i = 0; i < 24; i++) {
          const hourKey = `${String(i).padStart(2, '0')}h`;
          hours.push({ date: hourKey, count: 0 });
        }
        return hours;
      } else {
        return [];
      }
    }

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
      if (this.filteredInstallations && this.filteredInstallations.length > 0) {
        this.filteredInstallations.forEach(installation => {
          const date = new Date(installation.dateInstallation).toISOString().split('T')[0];
          grouped[date] = (grouped[date] || 0) + 1;
        });
      }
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
    if (!this.installations || this.installations.length === 0) {
      // Retourner des données par défaut pour hier
      const hours = [];
      for (let i = 0; i < 24; i++) {
        const hourKey = `${String(i).padStart(2, '0')}h`;
        hours.push({ date: hourKey, count: 0 });
      }
      return hours;
    }
    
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
    try {
      // Mettre à jour les graphiques même sans données (affichage des axes vides)
      this.updateDailyChart();
      this.updateWeeklyChart(); 
      this.updateMonthlyChart();
      this.updateYearlyChart();
    } catch (error) {
      console.error('Erreur lors de la mise à jour des graphiques:', error);
    }
  }

  private updateDailyChart(): void {
    try {
    const currentDayData = this.groupInstallationsByDay();
    const previousDayData = this.groupInstallationsByPreviousDay();

      if (!currentDayData || currentDayData.length === 0) {
        // Créer des données vides pour maintenir la structure du graphique
        this.dailyChartOptions.series = [{
          name: 'Aujourd\'hui',
          data: Array(24).fill(0),
          color: '#ff6700'
        }];
        
        this.dailyChartOptions.xaxis = {
          ...this.dailyChartOptions.xaxis,
          type: 'category',
          categories: Array.from({length: 24}, (_, i) => `${String(i).padStart(2, '0')}h`),
          title: { text: 'Heures' }
        };
        return;
      }

    if (this.selectedPeriod === 'day') {
      this.dailyChartOptions.series = [
        {
          name: 'Aujourd\'hui',
            data: currentDayData.map(item => Number(item.count) || 0),
          color: '#ff6700'
        },
        {
          name: 'Hier',
            data: previousDayData.map(item => Number(item.count) || 0),
          color: '#ffab40'
        }
      ];

      this.dailyChartOptions.xaxis = {
        ...this.dailyChartOptions.xaxis,
        type: 'category',
          categories: currentDayData.map(item => String(item.date) || ''),
        title: { text: 'Heures' }
      };

    } else {
      this.dailyChartOptions.series = [{
        name: 'Installations',
        data: currentDayData
          .filter(item => item.date && !isNaN(new Date(item.date).getTime()))
          .map(item => ({
            x: new Date(item.date).getTime(),
            y: Number(item.count) || 0
          })),
        color: '#ff6700'
      }];

      this.dailyChartOptions.xaxis = {
        ...this.dailyChartOptions.xaxis,
        type: 'datetime',
        title: { text: 'Date' }
      };
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du graphique quotidien:', error);
      this.dailyChartOptions.series = [];
    }
  }

  private updateWeeklyChart(): void {
    try {
    const currentWeekData = this.groupInstallationsByWeek();
    const previousWeekData = this.groupInstallationsByPreviousWeek();

      if (!currentWeekData || currentWeekData.length === 0) {
        console.warn('Aucune donnée pour le graphique hebdomadaire');
        this.weeklyChartOptions.series = [];
        return;
      }

    if (this.selectedPeriod === 'week') {
      this.weeklyChartOptions.series = [
        {
          name: 'Semaine actuelle',
          data: currentWeekData.map(item => Number(item.count) || 0),
          color: '#ff6700'
        },
        {
          name: 'Semaine précédente',
          data: previousWeekData.map(item => Number(item.count) || 0),
          color: '#ff9800'
        }
      ];

      this.weeklyChartOptions.xaxis = {
        ...this.weeklyChartOptions.xaxis,
        type: 'category',
        categories: currentWeekData.map(item => String(item.date) || ''),
        title: { text: 'Jours de la semaine' }
      };

    } else {
      this.weeklyChartOptions.series = [{
        name: 'Installations',
        data: currentWeekData
          .filter(item => item.date && !isNaN(new Date(item.date).getTime()))
          .map(item => ({
            x: new Date(item.date).getTime(),
            y: Number(item.count) || 0
          })),
        color: '#ff6700'
      }];

      this.weeklyChartOptions.xaxis = {
        ...this.weeklyChartOptions.xaxis,
        type: 'datetime',
        title: { text: 'Semaines' }
      };
    }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du graphique hebdomadaire:', error);
      this.weeklyChartOptions.series = [];
    }
  }

  private updateMonthlyChart(): void {
    try {
    const currentMonthData = this.groupInstallationsByMonth();
    const previousMonthData = this.groupInstallationsByPreviousMonth();

      if (!currentMonthData || currentMonthData.length === 0) {
        console.warn('Aucune donnée pour le graphique mensuel');
        this.monthlyChartOptions.series = [];
        return;
      }

    if (this.selectedPeriod === 'month') {
      this.monthlyChartOptions.series = [
        {
          name: 'Mois actuel',
          data: currentMonthData.map(item => Number(item.count) || 0),
          color: '#ff6700'
        },
        {
          name: 'Mois précédent',
          data: previousMonthData.map(item => Number(item.count) || 0),
          color: '#ffab40'
        }
      ];

      this.monthlyChartOptions.xaxis = {
        ...this.monthlyChartOptions.xaxis,
        type: 'category',
        categories: currentMonthData.map(item => String(item.date) || ''),
        title: { text: 'Jours du mois' }
      };

    } else {
      this.monthlyChartOptions.series = [{
        name: 'Installations',
        data: currentMonthData
          .filter(item => item.date && !isNaN(new Date(item.date).getTime()))
          .map(item => ({
            x: new Date(item.date).getTime(),
            y: Number(item.count) || 0
          })),
        color: '#ff6700'
      }];

      this.monthlyChartOptions.xaxis = {
        ...this.monthlyChartOptions.xaxis,
        type: 'datetime',
        title: { text: 'Mois' }
      };
    }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du graphique mensuel:', error);
      this.monthlyChartOptions.series = [];
    }
  }

  private updateYearlyChart(): void {
    try {
    const currentYearData = this.groupInstallationsByYear();

      if (!currentYearData || currentYearData.length === 0) {
        console.warn('Aucune donnée pour le graphique annuel');
        this.yearlyChartOptions.series = [];
        return;
      }

    if (this.selectedPeriod === 'year') {
      this.yearlyChartOptions.series = [
        {
          name: 'Année actuelle',
          data: currentYearData.map(item => Number(item.count) || 0),
          color: '#ff6700'
        }
      ];

      this.yearlyChartOptions.xaxis = {
        ...this.yearlyChartOptions.xaxis,
        type: 'category',
        categories: currentYearData.map(item => String(item.date) || ''),
        title: { text: 'Mois de l\'année' }
      };

    } else {
      this.yearlyChartOptions.series = [{
        name: 'Installations',
        data: currentYearData
          .filter(item => item.date && !isNaN(new Date(item.date).getTime()))
          .map(item => ({
            x: new Date(item.date).getTime(),
            y: Number(item.count) || 0
          })),
        color: '#ff6700'
      }];

      this.yearlyChartOptions.xaxis = {
        ...this.yearlyChartOptions.xaxis,
        type: 'datetime',
        title: { text: 'Années' }
      };
    }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du graphique annuel:', error);
      this.yearlyChartOptions.series = [];
    }
  }

  ngAfterViewInit(): void {
    // Initialiser la carte seulement si l'onglet carte est visible
    if (this.selectedTabIndex === 3) {
      this.initializeMap();
    }
    this.getUserLocation();
    
    // Force l'affichage des éléments après le rendu initial
    setTimeout(() => {
      this.showSkeletons = false;
      this.isLoading = false;
    }, 100);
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
        
        setTimeout(() => {
          this.updateCharts();
          this.updateMetrics();
        }, 100);
        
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

  // Initialisation carte avec style et position
  private initializeMap(centerLat: number = 14.6937, centerLng: number = -17.4441): void {
    try {
      const mapContainer = document.getElementById('map');
      if (mapContainer) {
        // Nettoyer le conteneur existant
        mapContainer.innerHTML = '';

        // Définir le token Mapbox
        (window as any).mapboxgl.accessToken = environment.mapboxToken;

        // Créer la carte Mapbox
        this.map = new (window as any).mapboxgl.Map({
          container: 'map',
          style: 'mapbox://styles/mapbox/streets-v11', // Style de base
          center: [centerLng, centerLat], // [longitude, latitude] - Sénégal par défaut
          zoom: 7, // Niveau de zoom initial
          maxZoom: 18,
          minZoom: 5
        });

        // Attendre le chargement complet de la carte
        this.map.on('load', () => {
          this.onMapLoaded();
        });

        // Gestion des erreurs
        this.map.on('error', (e: any) => {
          console.error('Erreur Mapbox:', e);
        });
        
        this.map.on('zoom', () => {
          this.currentZoom = this.map.getZoom();
        });
      }
    } catch (error) {
      console.error('Erreur d\'initialisation Mapbox:', error);
    }
  }

  private onMapLoaded(): void {
    this.isLoadingMap = false;
    
    // Vérifier que la carte est bien initialisée
    if (!this.map) {
      console.error('Carte non initialisée');
      return;
    }
    
    // Charger uniquement les marqueurs d'installations
    try {
      // Mettre à jour les marqueurs d'installations seulement si on a des données
      if (this.installations && this.installations.length > 0) {
        this.updateMapMarkers();
      }
    } catch (error) {
      console.error('Erreur lors du chargement des marqueurs:', error);
    }
  }

  // 📍 1. Marqueurs Installations 5G - Transformation des données pour la carte
  private prepareInstallationMarkers(): MapInstallation[] {
    return this.installations
      .filter(installation =>
        installation.latitude &&
        installation.longitude &&
        !isNaN(installation.latitude) &&
        !isNaN(installation.longitude)
      )
      .map(installation => ({
        ...installation,
        markerColor: this.getMarkerColor(installation),
        markerIcon: this.getMarkerIcon(installation),
        popupContent: this.generatePopupContent(installation),
        clusterGroup: installation.eligibilite?.toLowerCase().includes('éligible') &&
                     !installation.eligibilite?.toLowerCase().includes('non') ?
                     'eligible' : 'non-eligible'
      }));
  }

  // Couleurs et Icônes des Marqueurs
  private getMarkerColor(installation: Installation5G): string {
    if (installation.eligibilite?.toLowerCase().includes('éligible') &&
        !installation.eligibilite?.toLowerCase().includes('non')) {
      return '#4CAF50'; // Vert pour éligible
    } else if (installation.eligibilite?.toLowerCase().includes('non éligible') ||
               installation.eligibilite?.toLowerCase().includes('non-éligible')) {
      return '#F44336'; // Rouge pour non éligible
    } else {
      return '#FF9800'; // Orange pour statut indéterminé
    }
  }

  private getMarkerIcon(installation: Installation5G): string {
    switch (installation.techno?.toLowerCase()) {
      case '5g':
        return '5️⃣'; // Émoji 5G
      case '4g':
      case 'lte':
        return '📶'; // Signal réseau
      case '3g':
        return '📱'; // Téléphone mobile
      default:
        return '📡'; // Antenne générique
    }
  }

  // Création des Marqueurs Individuels
  private addInstallationMarkers(): void {
    const mapInstallations = this.prepareInstallationMarkers();

    // Filtrer selon le filtre sélectionné
    const filteredInstallations = this.filterMarkersBySelection(mapInstallations);

    filteredInstallations.forEach(installation => {
      // Créer l'élément DOM du marqueur personnalisé
      const markerElement = document.createElement('div');
      markerElement.className = 'custom-marker installation-marker';
      markerElement.innerHTML = `
        <div class="marker-pin" style="background-color: ${installation.markerColor}">
          <span class="marker-icon">${installation.markerIcon}</span>
        </div>
        <div class="marker-pulse"></div>
      `;

      // Créer le popup avec contenu détaillé
      const popup = new (window as any).mapboxgl.Popup({
        offset: 25,
        closeButton: true,
        closeOnClick: false,
        maxWidth: '300px'
      }).setHTML(installation.popupContent);

      // Ajouter le marqueur à la carte
      const marker = new (window as any).mapboxgl.Marker(markerElement)
        .setLngLat([installation.longitude, installation.latitude])
        .setPopup(popup)
        .addTo(this.map);

      // Stocker la référence pour gestion ultérieure
      this.installationMarkers.push({
        marker: marker,
        installation: installation,
        popup: popup
      });
    });
  }

  // Contenu des Popups Détaillés
  private generatePopupContent(installation: Installation5G): string {
    const ambassadorName = this.getAmbassadorName(installation.ambassadorId);
    const installationDate = new Date(installation.dateInstallation).toLocaleDateString('fr-FR');

    return `
      <div class="installation-popup">
        <div class="popup-header">
          <h3>${this.getMarkerIcon(installation)} Installation ${installation.techno}</h3>
          <span class="popup-status ${installation.eligibilite?.toLowerCase().includes('éligible') && !installation.eligibilite?.toLowerCase().includes('non') ? 'eligible' : 'non-eligible'}">
            ${installation.eligibilite}
          </span>
        </div>
        
        <div class="popup-content">
          <div class="popup-section">
            <h4>📋 Informations Client</h4>
            <p><strong>N° Demande:</strong> ${installation.numDemande}</p>
            <p><strong>Client:</strong> ${installation.nomClient} ${installation.prenomClient || ''}</p>
            <p><strong>ND:</strong> ${installation.ND}</p>
            <p><strong>Téléphone:</strong> ${installation.telClient}</p>
            <p><strong>Adresse:</strong> ${installation.adresseClient}</p>
          </div>
          
          <div class="popup-section">
            <h4>📡 Données Techniques</h4>
            <div class="tech-grid">
              <div class="tech-item">
                <span class="tech-label">RSRP:</span>
                <span class="tech-value">${installation.RSRP} dBm</span>
              </div>
              <div class="tech-item">
                <span class="tech-label">RSRQ:</span>
                <span class="tech-value">${installation.RSRQ} dB</span>
              </div>
              <div class="tech-item">
                <span class="tech-label">SNR:</span>
                <span class="tech-value">${installation.SNR || 'N/A'} dB</span>
              </div>
              <div class="tech-item">
                <span class="tech-label">Download:</span>
                <span class="tech-value">${installation.download} Mbps</span>
              </div>
              <div class="tech-item">
                <span class="tech-label">Upload:</span>
                <span class="tech-value">${installation.upload} Mbps</span>
              </div>
              <div class="tech-item">
                <span class="tech-label">Distance:</span>
                <span class="tech-value">${installation.distance} m</span>
              </div>
            </div>
          </div>
          
          <div class="popup-section">
            <h4>🔧 Équipement</h4>
            <p><strong>Type Modem:</strong> ${installation.typeModem}</p>
            <p><strong>N° Série:</strong> ${installation.numSerie}</p>
            <p><strong>Cellule:</strong> ${installation.cellule}</p>
          </div>
          
          <div class="popup-footer">
            <p><strong>🧑‍💼 Technicien:</strong> ${ambassadorName}</p>
            <p><strong>📅 Date:</strong> ${installationDate}</p>
          </div>
        </div>
        
        <div class="popup-actions">
          <button onclick="viewInstallationDetails('${installation.id}')" class="btn-details">
            Voir détails
          </button>
          <button onclick="generateInstallationPDF('${installation.id}')" class="btn-pdf">
            Export PDF
          </button>
        </div>
      </div>
    `;
  }

  private getAmbassadorName(ambassadorId: string): string {
    const ambassador = this.ambassadors.find(a => a.id === ambassadorId);
    return ambassador ? `${ambassador.firstName} ${ambassador.lastName}` : 'Non assigné';
  }

  private filterMarkersBySelection(installations: MapInstallation[]): MapInstallation[] {
    switch (this.selectedMapFilter) {
      case 'eligible':
        return installations.filter(installation => installation.clusterGroup === 'eligible');
      case 'non-eligible':
        return installations.filter(installation => installation.clusterGroup === 'non-eligible');
      default:
        return installations;
    }
  }

  // 🔥 2. Heatmap - Densité des Installations
  private addInstallationHeatmap(): void {
    if (!this.map) {
      console.error('Carte non initialisée pour la heatmap');
      return;
    }

    try {
      // Préparer les données au format GeoJSON
      const heatmapData = this.prepareHeatmapData();

      if (!heatmapData || !heatmapData.features || heatmapData.features.length === 0) {
        console.warn('Aucune donnée disponible pour la heatmap');
        return;
      }

      // Ajouter la source de données à la carte
      this.map.addSource('installations-heatmap', {
        type: 'geojson',
        data: heatmapData
      });

    // Ajouter la couche heatmap
    this.map.addLayer({
      id: 'installations-heatmap-layer',
      type: 'heatmap',
      source: 'installations-heatmap',
      maxzoom: 15, // Masquer à fort zoom pour voir les marqueurs
      paint: {
        // Configuration du rayon de la heatmap selon le zoom
        'heatmap-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          5, 2,   // Zoom 5 = rayon 2px
          10, 20, // Zoom 10 = rayon 20px
          15, 40  // Zoom 15 = rayon 40px
        ],

        // Configuration du poids selon l'éligibilité
        'heatmap-weight': [
          'case',
          ['==', ['get', 'eligible'], true], 1.0, // Installations éligibles = poids 1
          0.3 // Installations non éligibles = poids 0.3
        ],

        // Intensité selon le zoom
        'heatmap-intensity': [
          'interpolate',
          ['linear'],
          ['zoom'],
          5, 0.5,  // Zoom faible = intensité faible
          10, 1.0, // Zoom moyen = intensité normale
          15, 1.5  // Zoom fort = intensité élevée
        ],

        // Dégradé de couleurs
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0, 'rgba(33,102,172,0)',      // Transparent
          0.2, 'rgb(103,169,207)',      // Bleu clair
          0.4, 'rgb(209,229,240)',      // Bleu très clair
          0.6, 'rgb(253,219,199)',      // Orange clair
          0.8, 'rgb(239,138,98)',       // Orange
          1, 'rgb(178,24,43)'           // Rouge intense
        ],

        // Opacité selon le zoom
        'heatmap-opacity': [
          'interpolate',
          ['linear'],
          ['zoom'],
          5, 0.8,  // Très visible à faible zoom
          10, 0.6, // Moyennement visible
          15, 0.1  // Presque invisible à fort zoom
        ]
      }
    });
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la heatmap:', error);
    }
  }

  // Préparer les données GeoJSON pour la heatmap
  private prepareHeatmapData(): any {
    let filteredInstallations = this.installations.filter(installation =>
      installation.latitude &&
      installation.longitude &&
      !isNaN(installation.latitude) &&
      !isNaN(installation.longitude)
    );

    // Appliquer le filtre sélectionné
    switch (this.selectedMapFilter) {
      case 'eligible':
        filteredInstallations = filteredInstallations.filter(installation =>
          installation.eligibilite?.toLowerCase().includes('éligible') &&
          !installation.eligibilite?.toLowerCase().includes('non')
        );
        break;
      case 'non-eligible':
        filteredInstallations = filteredInstallations.filter(installation =>
          !installation.eligibilite?.toLowerCase().includes('éligible') ||
          installation.eligibilite?.toLowerCase().includes('non')
        );
        break;
      case 'all':
      default:
        // Garder toutes les installations filtrées (déjà filtré par coordonnées valides)
        break;
    }

    return {
      type: 'FeatureCollection',
      features: filteredInstallations.map(installation => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [installation.longitude, installation.latitude]
        },
        properties: {
          id: installation.id,
          eligible: installation.eligibilite?.toLowerCase().includes('éligible') &&
                   !installation.eligibilite?.toLowerCase().includes('non'),
          techno: installation.techno,
          download: installation.download || 0,
          upload: installation.upload || 0
        }
      }))
    };
  }

  // 📶 3. Cellules 5G Réseau
  private loadCells5G(): void {
    this.isLoadingCells = true;

    // ENDPOINT: GET /api/cells5g
    this.http.get<Cell5G[]>('/api/cells5g').subscribe({
      next: (cells) => {
        this.cells5G = cells;
        if (this.map && this.showCells) {
          this.addCellMarkers();
        }
        this.isLoadingCells = false;
      },
      error: (error) => {
        console.error('Erreur chargement cellules:', error);
        this.isLoadingCells = false;
      }
    });
  }

  private addCellMarkers(): void {
    this.cells5G.forEach(cell => {
      // Créer marqueur cellule avec style différent
      const cellElement = document.createElement('div');
      cellElement.className = 'custom-marker cell-marker';
      cellElement.innerHTML = `
        <div class="cell-pin tech-${cell.techno.toLowerCase()}">
          <span class="cell-icon">📡</span>
          <span class="cell-tech">${cell.techno}</span>
        </div>
        <div class="cell-coverage"></div>
      `;

      // Popup cellule avec infos techniques
      const cellPopup = new (window as any).mapboxgl.Popup({
        offset: 15,
        closeButton: true,
        maxWidth: '250px'
      }).setHTML(this.generateCellPopupContent(cell));

      // Ajouter à la carte
      const cellMarker = new (window as any).mapboxgl.Marker(cellElement)
        .setLngLat([cell.longitude, cell.latitude])
        .setPopup(cellPopup)
        .addTo(this.map);

      this.cellMarkers.push({
        marker: cellMarker,
        cell: cell,
        popup: cellPopup
      });
    });
  }

  private generateCellPopupContent(cell: Cell5G): string {
    return `
      <div class="cell-popup">
        <div class="cell-header">
          <h3>📡 ${cell.techno} - ${cell.nameSite}</h3>
        </div>
        
        <div class="cell-details">
          <p><strong>Cellule:</strong> ${cell.cellName}</p>
          <p><strong>PCI:</strong> ${cell.properties.physicalCellId5G}</p>
          <p><strong>TAC:</strong> ${cell.properties.tac5G}</p>
          <p><strong>Bande:</strong> ${cell.properties.band} MHz</p>
          <p><strong>EARFCN:</strong> ${cell.properties.earfcn}</p>
          <p><strong>eNodeB:</strong> ${cell.properties.enodeBId}</p>
        </div>
      </div>
    `;
  }

  // 🌐 4. Données Éligibilité Fibre
  private loadEligibiliteFibre(): void {
    this.isLoadingEligibilite = true;

    // ENDPOINT: GET /api/eligibilite-fibre  
    this.http.get<EligibiliteFibre[]>('/api/eligibilite-fibre').subscribe({
      next: (data) => {
        this.eligibiliteFibre = data;
        if (this.map) {
          this.addFiberLayer();
        }
        this.isLoadingEligibilite = false;
      },
      error: (error) => {
        console.error('Erreur chargement éligibilité fibre:', error);
        this.isLoadingEligibilite = false;
      }
    });
  }

  private addFiberLayer(): void {
    // Préparer les données GeoJSON avec statistiques fibre
    const fiberGeoJSON = this.prepareFiberGeoJSON();

    // Ajouter source données fibre
    this.map.addSource('fiber-data', {
      type: 'geojson',
      data: fiberGeoJSON
    });

    // Couche de remplissage selon le taux de pénétration
    this.map.addLayer({
      id: 'fiber-choropleth',
      type: 'fill',
      source: 'fiber-data',
      paint: {
        'fill-color': [
          'interpolate',
          ['linear'],
          ['get', 'taux_penetration'],
          0, '#fee5d9',    // 0% = Beige très clair
          20, '#fcbba1',   // 20% = Orange clair
          40, '#fc9272',   // 40% = Orange
          60, '#fb6a4a',   // 60% = Orange foncé
          80, '#de2d26',   // 80% = Rouge
          100, '#a50f15'   // 100% = Rouge foncé
        ],
        'fill-opacity': 0.6
      }
    });

    // Contours des communes
    this.map.addLayer({
      id: 'fiber-borders',
      type: 'line',
      source: 'fiber-data',
      paint: {
        'line-color': '#ffffff',
        'line-width': 1,
        'line-opacity': 0.8
      }
    });

    // Interaction au survol
    this.map.on('mouseenter', 'fiber-choropleth', (e: any) => {
      this.map.getCanvas().style.cursor = 'pointer';

      // Afficher popup avec stats fibre
      const properties = e.features[0].properties;
      const popup = new (window as any).mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false
      })
      .setLngLat(e.lngLat)
      .setHTML(this.generateFiberPopupContent(properties))
      .addTo(this.map);

      this.currentFiberPopup = popup;
    });

    this.map.on('mouseleave', 'fiber-choropleth', () => {
      this.map.getCanvas().style.cursor = '';
      if (this.currentFiberPopup) {
        this.currentFiberPopup.remove();
        this.currentFiberPopup = null;
      }
    });
  }

  private generateFiberPopupContent(properties: any): string {
    return `
      <div class="fiber-popup">
        <h4>🌐 ${properties.commune}</h4>
        <div class="fiber-stats">
          <div class="stat-row">
            <span>Taux pénétration:</span>
            <strong>${properties.taux_penetration.toFixed(1)}%</strong>
          </div>
          <div class="stat-row">
            <span>Total éligible:</span>
            <strong>${properties.total_eql.toLocaleString('fr-FR')}</strong>
          </div>
          <div class="stat-row">
            <span>Brins occupés:</span>
            <strong>${properties.brin_occupe.toLocaleString('fr-FR')}</strong>
          </div>
          <div class="stat-row">
            <span>Ménages:</span>
            <strong>${properties.menage.toLocaleString('fr-FR')}</strong>
          </div>
        </div>
      </div>
    `;
  }

  private prepareFiberGeoJSON(): any {
    return {
      type: 'FeatureCollection',
      features: this.eligibiliteFibre.map(commune => ({
        type: 'Feature',
        properties: {
          commune: commune.commune,
          taux_penetration: commune.taux_penetration,
          total_eql: commune.total_eql,
          brin_occupe: commune.brin_occupe,
          menage: commune.menage
        },
        geometry: commune.geometry
      }))
    };
  }

  // 🗺️ 5. Découpage Administratif (Communes)
  private loadCommunesGeo(): void {
    this.isLoadingCommunes = true;

    // FICHIER LOCAL: /assets/geo/Communes.json
    this.http.get<any>('/assets/geo/Communes.json').subscribe({
      next: (geoData) => {
        // Traitement TopoJSON vers GeoJSON si nécessaire
        if (geoData.type === 'Topology') {
          this.communesGeo = topojson.feature(geoData, geoData.objects.communes);
        } else {
          this.communesGeo = geoData;
        }

        if (this.map && this.showCommunes) {
          this.addCommunesLayer();
        }
        this.isLoadingCommunes = false;
      },
      error: (error) => {
        console.error('Erreur chargement communes:', error);
        this.isLoadingCommunes = false;
      }
    });
  }

  // Ajout couche communes
  private addCommunesLayer(): void {
    this.map.addSource('communes', {
      type: 'geojson',
      data: this.communesGeo
    });

    // Contours communes
    this.map.addLayer({
      id: 'communes-borders',
      type: 'line',
      source: 'communes',
      paint: {
        'line-color': '#627BC1',
        'line-width': [
          'interpolate',
          ['linear'],
          ['zoom'],
          5, 0.5,  // Zoom faible = trait fin
          10, 1,   // Zoom moyen = trait normal
          15, 2    // Zoom fort = trait épais
        ],
        'line-opacity': 0.7
      }
    });

    // Labels communes (zoom élevé uniquement)
    this.map.addLayer({
      id: 'communes-labels',
      type: 'symbol',
      source: 'communes',
      minzoom: 12, // Visible uniquement à partir du zoom 12
      layout: {
        'text-field': ['get', 'nom'],
        'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
        'text-size': 12,
        'text-transform': 'uppercase',
        'text-letter-spacing': 0.05
      },
      paint: {
        'text-color': '#627BC1',
        'text-halo-color': '#ffffff',
        'text-halo-width': 1.5
      }
    });
  }

  private updateMapMarkers(): void {
    if (!this.map || !this.installations || this.installations.length === 0) {
      console.warn('Carte ou données d\'installations non disponibles');
      return;
    }

    try {
      // Effacer les marqueurs existants
      this.clearExistingMarkers();

    if (this.mapViewType === 'markers') {
        this.addInstallationMarkers();
    } else {
        this.addInstallationHeatmap();
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour des marqueurs:', error);
    }
  }

  private clearExistingMarkers(): void {
    try {
      // Supprimer les marqueurs d'installations
      this.installationMarkers.forEach(markerData => {
        if (markerData.marker) {
          markerData.marker.remove();
        }
      });
      this.installationMarkers = [];

      // Supprimer les couches de heatmap
      if (this.map && this.map.getLayer('installations-heatmap-layer')) {
        this.map.removeLayer('installations-heatmap-layer');
      }
      if (this.map && this.map.getSource('installations-heatmap')) {
        this.map.removeSource('installations-heatmap');
      }
    } catch (error) {
      console.error('Erreur lors du nettoyage des marqueurs:', error);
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
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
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

  // 🎛️ 6. Contrôles et Filtres de la Carte
  onMapFilterChange(filter: string): void {
    this.selectedMapFilter = filter;
    this.updateMapMarkers();
  }

  onMapViewTypeChange(viewType: string): void {
    this.mapViewType = viewType;
    this.updateMapMarkers();
  }


  private filterInstallationMarkers(): void {
    this.installationMarkers.forEach(markerData => {
      const installation = markerData.installation;
      let shouldShow = true;

      switch (this.selectedMapFilter) {
        case 'eligible':
          shouldShow = installation.eligibilite?.toLowerCase().includes('éligible') &&
                      !installation.eligibilite?.toLowerCase().includes('non');
          break;
        case 'non-eligible':
          shouldShow = !installation.eligibilite?.toLowerCase().includes('éligible') ||
                      installation.eligibilite?.toLowerCase().includes('non');
          break;
        case 'all':
        default:
          shouldShow = true;
          break;
      }

      // Afficher/masquer le marqueur
      if (shouldShow) {
        markerData.marker.addTo(this.map);
      } else {
        markerData.marker.remove();
      }
    });
  }

  private updateHeatmapData(): void {
    if (this.map && this.map.getLayer('installations-heatmap-layer')) {
      const heatmapData = this.prepareHeatmapData();
      if (this.map.getSource('installations-heatmap')) {
        this.map.getSource('installations-heatmap').setData(heatmapData);
      }
    }
  }

  // Basculer visibilité des couches
  private toggleLayerVisibility(layerId: string, visible: boolean): void {
    if (this.map.getLayer(layerId)) {
      this.map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
    }
  }

  // Contrôles de couches
  toggleCellsVisibility(): void {
    this.showCells = !this.showCells;
    this.toggleLayerVisibility('cells5g', this.showCells);
  }

  toggleCommunesVisibility(): void {
    this.showCommunes = !this.showCommunes;
    this.toggleLayerVisibility('communes-borders', this.showCommunes);
    this.toggleLayerVisibility('communes-labels', this.showCommunes);
  }

  toggleFiberVisibility(): void {
    this.showFiber = !this.showFiber;
    this.toggleLayerVisibility('fiber-choropleth', this.showFiber);
    this.toggleLayerVisibility('fiber-borders', this.showFiber);
  }

  onTabChange(index: number): void {
    console.log('Tab changed to:', index);
    this.selectedTabIndex = index;

    // Initialiser la carte quand l'onglet carte est sélectionné (index 3)
    if (index === 3 && !this.map) {
      setTimeout(() => {
        try {
        this.initializeMap();
        } catch (error) {
          console.error('Erreur lors de l\'initialisation de la carte:', error);
        }
      }, 100);
    }

    // Redimensionner les graphiques quand l'onglet évolution est sélectionné (index 2)
    if (index === 2) {
      setTimeout(() => {
        try {
        this.resizeCharts();
        } catch (error) {
          console.error('Erreur lors du redimensionnement des graphiques:', error);
        }
      }, 100);
    }
  }
  
  private resizeCharts(): void {
    // Forcer le redimensionnement des graphiques ApexCharts
    try {
      if (window.ApexCharts) {
        window.ApexCharts.exec('dailyChart', 'updateOptions', {});
        window.ApexCharts.exec('weeklyChart', 'updateOptions', {});
        window.ApexCharts.exec('monthlyChart', 'updateOptions', {});
        window.ApexCharts.exec('yearlyChart', 'updateOptions', {});
      }
    } catch (error) {
      console.warn('Error resizing charts:', error);
    }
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
    return Math.round((this.eligibleInstallationsCount / this.totalInstallationsCount) * 100);
  }

  getNonEligiblePercentage(): number {
    if (this.totalInstallationsCount === 0) return 0;
    return Math.round((this.nonEligibleInstallationsCount / this.totalInstallationsCount) * 100);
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

  // Redirection vers l'application QoS Ambassadors
  openQosAmbassadors(): void {
    const packageName = 'com.orange.qosambassadors';
    const downloadUrl = 'https://drive.google.com/file/d/1pSpkJe9_JYbJISS9JEjay7jhaCYgzc2F/view?usp=sharing';
    
    // Détecter si nous sommes sur mobile ou desktop
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      // Sur mobile, essayer d'ouvrir l'app avec un custom scheme
      this.tryOpenMobileApp(packageName, downloadUrl);
    } else {
      // Sur desktop, rediriger directement vers le téléchargement
      console.log('Plateforme desktop détectée, redirection vers le téléchargement');
      window.open(downloadUrl, '_blank');
    }
  }

  private tryOpenMobileApp(packageName: string, downloadUrl: string): void {
    const appUrl = `${packageName}://`;
    let appOpened = false;
    let timeoutId: any;
    
    // Fonction de fallback
    const fallback = () => {
      if (!appOpened) {
        console.log('Application non installée, redirection vers le téléchargement');
        window.open(downloadUrl, '_blank');
      }
    };
    
    // Écouter le blur de la fenêtre (indique que l'app s'est ouverte)
    const handleBlur = () => {
      appOpened = true;
      clearTimeout(timeoutId);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
    
    // Écouter le focus de la fenêtre (retour à l'app web)
    const handleFocus = () => {
      if (appOpened) {
        window.removeEventListener('focus', handleFocus);
        window.removeEventListener('blur', handleBlur);
        clearTimeout(timeoutId);
      }
    };
    
    // Ajouter les event listeners
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    
    // Timeout de sécurité (2 secondes)
    timeoutId = setTimeout(fallback, 2000);
    
    // Essayer d'ouvrir l'app directement depuis l'événement utilisateur
    try {
      // Créer un lien temporaire et le cliquer immédiatement
      const link = document.createElement('a');
      link.href = appUrl;
      link.style.display = 'none';
      document.body.appendChild(link);
      
      // Cliquer immédiatement pour respecter le "user gesture"
      link.click();
      
      // Nettoyer immédiatement
      setTimeout(() => {
        if (link.parentNode) {
          link.parentNode.removeChild(link);
        }
      }, 100);
      
    } catch (error) {
      console.log('Erreur lors de l\'ouverture de l\'app:', error);
      // En cas d'erreur, rediriger immédiatement
      clearTimeout(timeoutId);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.open(downloadUrl, '_blank');
    }
  }
}