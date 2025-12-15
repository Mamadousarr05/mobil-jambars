import { AfterViewInit, Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren, ChangeDetectorRef } from '@angular/core';

import { DayRange, NurByHour, NurData } from '../models/nur_data.model';import {catchError, forkJoin, Observable,
  of} from 'rxjs';

import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexYAxis,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexTooltip,
  ApexStroke,
  ApexMarkers,
  ApexFill,
  ApexGrid,
  ApexPlotOptions,
  ApexLegend,
  ChartComponent
} from 'ng-apexcharts';
import { Subject, BehaviorSubject, timer } from 'rxjs';
import { Prediction } from '../models/prediction_model';
import { WeatherDataService } from '../nurServices/nur-data-services';
import { NurHourlyService } from '../nurServices/nur-hourly-service';
import { PredictService } from '../nurServices/prediction_data_service';
import { HttpErrorResponse } from '@angular/common/http';
import {DatePipe} from "@angular/common";
import {map, filter, take} from "rxjs/operators";
import { CacheService } from 'src/app/services/cache.service';
import { NAV_MENU_NUR } from 'src/app/constantes/cons';
import { NurRegionsService } from '../nurServices/nur-regions-service';


declare const $: any;

export type ChartOptions = {
  series: ApexAxisChartSeries ;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis?: ApexYAxis;
  title: ApexTitleSubtitle;
  dataLabels?: ApexDataLabels;
  tooltip?: ApexTooltip;
  stroke?: ApexStroke;
  markers?: ApexMarkers;
 fill?: ApexFill;
 grid?: ApexGrid;
 plotOptions?: ApexPlotOptions;
 legend?: ApexLegend;
};

@Component({
  selector: 'app-nur-views',
  templateUrl: './nur-views.component.html',
  styleUrls: ['./nur-views.component.scss']
})


export class NurViewsComponent implements OnInit,AfterViewInit {

  @ViewChild('todayCard') todayCard!: ElementRef;
  @ViewChild('regionsChart') regionsChart!: ChartComponent;
  @ViewChild('chartScrollContainer') chartScrollContainer!: ElementRef;
  navMenu = NAV_MENU_NUR;
  dtOptions: any = {};
  dtTrigger: Subject<any> = new Subject();
  weatherData: NurData;
  previousMonthData: NurData ;
  today: string;
  dayRanges: DayRange[] = [];
  searching = false;
  ready = false;
  public comparisonChartOptions: Partial<ChartOptions> | null = null;
  searchingDayRang = false;
  readyDayRang = false;
  previousDays: any[] = [];
  chartDays:any
  chartYear:any
  nur2G:number=0;
  nur3G:number=0;
  nur4G:number=0;
  nur5G:number=0;
  chartMonth:any
  monthlyData: any[] = [];
  currentDate: string = new Date().toISOString().split('T')[0];
  chartWeek: any;
  chartYearWeek: any;
  showStyle:boolean = false;
  searchingChart:boolean = false;

  currentView: string = 'day';
  showChartContent: boolean = true;
  filtreChartYear:string [] = ["Mois","Semaine"];
  filtreChartYearSelected : string = "Mois"
  @ViewChildren('weatherCard') weatherCards!: QueryList<ElementRef>;
  showChart:boolean = false
  preduction: Prediction[] = [];
  nurByHour:NurByHour[] = [];
  isLoading: boolean = false;
  @ViewChild("chart") chart: any;
  router: any;
  // Dans le parent :
  chartData = [
  { color: '#ffa500', value: this.nur2G , name: '2G' , text: 'white' },
  { color: '#ff6347', value: this.nur3G , name: '3G' , text: 'white' },
  { color: '#6a5acd', value: this.nur4G , name: '4G' , text: 'white' },
  { color: '#d3d3d3', value: this.nur5G , name: '5G' , text: 'black' }
  ];

  public chartOptions: Partial<ChartOptions>;
  prediction: Prediction[]= [];
  predictionHoraires: Prediction[]= [];

  private readonly HIGHLIGHT_DURATION = 1000;
  private scrollAttempts = 0;
  private readonly maxScrollAttempts = 5;

  private dataLoaded = new BehaviorSubject<boolean>(false);
  private readonly SCROLL_DELAY = 300;

  private isDataLoaded = false;
  modalchat=false;
  loadingRegions = false;
  public regionsChartOptions: Partial<ChartOptions>;
  chartPageIndex = 0;
  hasUserSwiped = false;

  constructor(private weatherService: WeatherDataService,private predictionService: PredictService,
    private datePipe: DatePipe, private cdr: ChangeDetectorRef, private cacheService: CacheService,
    private nurRegionsService: NurRegionsService, private nurHourlyService: NurHourlyService) {
    const todayDate = new Date();
    this.weatherData = new NurData()
    this.previousMonthData = new NurData()
    this.today = todayDate.toISOString().split('T')[0];
    this.chartOptions = {
      series: [],
      chart: {
        type: 'line', 
        height: 350,  
      },
      xaxis: {
        categories: [],
      },
      title: {
        text: 'Default Title',
      },
    };

    this.regionsChartOptions = {
      series: [{
        name: "NUR 2G",
        data: []
      }, {
        name: "NUR 3G",
        data: []
      }, {
        name: "NUR 4G",
        data: []
      }, {
        name: "NUR 5G",
        data: []
      }],
      chart: {
        type: "bar",
        height: 350,
        stacked: true,
        animations: {
          enabled: true
        },
        background: '#FFFFFF'
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "80%"
        }
      },
      xaxis: {
        categories: [],
        labels: {
          rotate: -90,
          style: {
            fontSize: '12px'
          }
        }
      },
      yaxis: {
        labels: {
          formatter: this.formatYAxisLabel
        }
      },
      dataLabels: {
        enabled: true,
        formatter: (val: number) => val.toFixed(1),
        style: {
          colors: ['#000000'], 
          fontWeight: 'bold'  
        },
      },
      tooltip: {
        y: {
          formatter: (val: number) => val.toFixed(1)
        }
      },
      legend: {
        position: "top",
        horizontalAlign: "center"
      },
      title: {
        text: "NUR PAR RÉGION",
        align: "center"
      }
    };
  }
  isLoadingChart: boolean = false;
  chartLoadError: boolean = false;
  // États spécifiques pour l'évolution horaire 30mn
  isLoadingHourly: boolean = false;
  hourlyLoadError: boolean = false;


  ngOnInit(): void {
    let language = {
      processing: "Traitement en cours...",
      search: "Rechercher&nbsp;:",
      lengthMenu: "Afficher _MENU_ &eacute;l&eacute;ments",
      info: "Affichage des &eacute;lements _START_ &agrave; _END_ sur _TOTAL_ &eacute;l&eacute;ments",
      infoEmpty:
        "Affichage des &eacute;lements 0 &agrave; 0 sur 0 &eacute;l&eacute;ments",
      infoFiltered: "(filtr&eacute; de _MAX_ &eacute;l&eacute;ments au total)",
      infoPostFix: "",
      loadingRecords: "Chargement en cours...",
      zeroRecords: "Aucun &eacute;lement &agrave; afficher",
      emptyTable: "Aucun &eacute;lement disponible dans le tableau",
      paginate: {
        first: "Premier",
        previous: "Pr&eacute;c&eacute;dent",
        next: "Suivant",
        last: "Dernier",
      },
      aria: {
        sortAscending: ": activer pour trier la colonne par ordre croissant",
        sortDescending: ": activer pour trier la colonne par ordre décroissant",
      },
    };

    this.dtOptions = {
      pagingType: "full_numbers",
      sorting: true,
      pageLength: 10,
      retrieve: true,
      language: language,
      dom: "Bfrtip",
      // Configure the buttons
      buttons: [],
    };
    
    this.loadWeatherData(this.today);
    // Vue par défaut de la carte d'évolution : Jour
    this.currentView = 'day';
    this.isLoadingChart = true;
    this.chartLoadError = false;
    // Chargement de la vue d'évolution (carte) Jour
    this.loadDailyEvolution(this.today);
    // Chargement de l'évolution horaire 30mn pour le bloc "Évolution horaire"
    this.loadData30mn(this.today);
    //this.scrollToToday();
    //this.loadDataAndPrepareCharts();
    //this.loadRegionsData();

    // Observer pour le scroll
    this.dataLoaded
      .pipe(
        filter(loaded => loaded),
        take(1)
      )
      .subscribe(() => {
        timer(this.SCROLL_DELAY).subscribe(() => {
          this.scrollToTodayCard();
          this.highlightTodayCard();
        });
      });
  }

  ngAfterViewInit() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
          }
        });
      },
      { threshold: 0.2 } 
    );

    this.weatherCards.forEach((card) => observer.observe(card.nativeElement));

    if (this.isDataLoaded) {
      this.scrollToTodayCard();
    }

    // Attendre que les données soient chargées
    setTimeout(() => {
      this.scrollToToday();
    }, 500);

    // Attendre que les données soient chargées
    this.dataLoaded.subscribe(loaded => {
      if (loaded) {
        // Ajouter un petit délai pour s'assurer que les cartes sont rendues
        setTimeout(() => {
          this.scrollToTodayCard();
        }, 300);
      }
    });

    // Initialiser le défilement des graphiques
    this.initChartScrolling();

    // Ajouter un écouteur pour les changements d'orientation
    window.addEventListener('resize', () => {
      this.adjustChartSize();
    });
    
    // Ajuster initialement la taille du graphique
    setTimeout(() => {
      this.adjustChartSize();
    }, 500);
  }

  // Initialiser le défilement des graphiques
  private initChartScrolling() {
    // Attendre que les références soient disponibles
    setTimeout(() => {
      if (this.chartScrollContainer && this.chartScrollContainer.nativeElement) {
        const container = this.chartScrollContainer.nativeElement;
        
        // Ajouter l'écouteur d'événement de défilement
        const boundOnScroll = this.onChartScroll.bind(this);
        container.addEventListener('scroll', boundOnScroll);
        
        // Forcer un défilement initial pour activer les mécanismes de défilement
        container.scrollLeft = 1;
        setTimeout(() => {
          container.scrollLeft = 0;
        }, 50);
        
        //console.log('Chart scrolling initialized');
      } else {
        //console.log('Chart scroll container not available yet, retrying...');
        this.initChartScrolling(); // Réessayer
      }
    }, 500);
  }

  private scrollToToday() {
    if (this.todayCard && this.todayCard.nativeElement) {
      const element = this.todayCard.nativeElement;
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'center',
        inline: 'center'
      });
    }
  }
  setSelectChartYear(value:string){
    this.filtreChartYearSelected = value
  }



  showTech(tech:string){
    return this.chartData.find(item => item.name === tech);
  }
  appliStyle(){
    const total = this.nur2G + this.nur3G + this.nur4G + this.nur5G;
    
    // Calculer les pourcentages (relatifs à la somme totale)
    const percentages = {
      '2g': (this.nur2G / total) * 100,
      '3g': (this.nur3G / total) * 100,
      '4g': (this.nur4G / total) * 100,
      '5g': (this.nur5G / total) * 100
    };
    
    // Calculer les positions cumulatives pour le gradient
    let cumulative = 0;
    const positions = {
      '2g': {
        start: 0,
        end: percentages['2g']
      },
      '3g': {
        start: percentages['2g'],
        end: percentages['2g'] + percentages['3g']
      },
      '4g': {
        start: percentages['2g'] + percentages['3g'],
        end: percentages['2g'] + percentages['3g'] + percentages['4g']
      },
      '5g': {
        start: percentages['2g'] + percentages['3g'] + percentages['4g'],
        end: 100
      }
    };
    
    
    const gap = 2; 
    const conicGradient = `
      conic-gradient(
        #ffa500 0% ${positions['2g'].end - gap}%,       /* Orange (2G) */
        transparent ${positions['2g'].end - gap}% ${positions['2g'].end}%,  /* Espace vide */
        #ff6347 ${positions['2g'].end}% ${positions['3g'].end - gap}%,      /* Rouge (3G) */
        transparent ${positions['3g'].end - gap}% ${positions['3g'].end}%,  /* Espace vide */
        #6a5acd ${positions['3g'].end}% ${positions['4g'].end - gap}%,      /* Violet (4G) */
        transparent ${positions['4g'].end - gap}% ${positions['4g'].end}%,  /* Espace vide */
        #d3d3d3 ${positions['4g'].end}% ${positions['5g'].end - gap}%,      /* Gris (5G) */
        transparent ${positions['5g'].end - gap}% 100%  /* Espace vide */
      )
    `;
    const styleElement = document.createElement('style');
    styleElement.type = 'text/css';
    styleElement.innerHTML = `
      .circle-chart {
        position: relative;
        width: 250px;
        height: 250px;
        border-radius: 50%;
        background: ${conicGradient};
        display: flex;
        justify-content: center;
        align-items: center;
      }
    `;
    document.head.appendChild(styleElement);
    this.showStyle = true;
  }
  getHourlyWeight(): number {
    const alpha = 10;
    const totalHours = 24; 
    const targetTime = 17;
    const targetWeight = 0.9;
    const b = (targetTime / totalHours) - (Math.log((1 / targetWeight) - 1) / -alpha);

    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const t = currentHour + currentMinute / 60;
    
    const exponent = -alpha * (t / totalHours - b);
    const weight = 1 / (1 + Math.exp(exponent));

    return weight;
  }


  
  getPredictions() {

    if (this.weatherData?.dayRange && Array.isArray(this.weatherData.dayRange)) {

      const request = {
        data: this.weatherData.dayRange.map(day => ({
          ds: day.date?.split('T')[0], 
          y: day.nur
        })),
        periods: 5
      };
      this.isLoading = true; 
      // Appeler le service pour envoyer la requête
      this.predictionService.getPredictions(request).subscribe(
        (res) => {
          if (res && res.length > 0) {

            // Appeler getDailyPredictions et attendre sa valeur
            this.getDailyPredictions().then((dailyPrediction) => {
                let poids=this.getHourlyWeight();
               res[0].yhat =(1-poids)* res[0].yhat + poids*dailyPrediction; // Mettre à jour res[0].yhat avec la valeur retournée

              this.isLoading = false; // Fin du chargement
            }).catch((error) => {
              this.isLoading = false; // Fin du chargement même en cas d'erreur
            });
          }

          this.prediction = res;

        },
        (error) => {
        
        }
      );
    } else {
      
    }
  }

  getDailyPredictions(): Promise<number> {

    return new Promise((resolve, reject) => {
      const currentDate = new Date();
      const currentDateString = currentDate.toISOString().split('T')[0]; // Date actuelle au format 'yyyy-MM-dd'
      const midnight = new Date(currentDate);
      midnight.setHours(24, 0, 0, 0); // Réglez l'heure à minuit

      // Calculer la différence en minutes entre l'heure actuelle et minuit
      const diffInMinutes = (midnight.getTime() - currentDate.getTime()) / (1000 * 60);

      // Calculer le nombre de périodes de 30 minutes restantes
      const remainingPeriods = Math.floor(diffInMinutes / 30) + 1;


      // Charger les données des 7 derniers jours
      this.loadLast7DaysData().subscribe(
        (last7DaysData: any[]) => {

          if (Array.isArray(last7DaysData) && last7DaysData.length > 0) {
            const todayData = last7DaysData.filter(day => day.date.startsWith(currentDateString));

            if (todayData.length > 0) {
              // Préparer la requête pour l'API de prédiction
              const request = {
                data: last7DaysData.map(day => ({
                  ds: this.datePipe.transform(day.date, 'yyyy-MM-dd HH:mm:ss'),
                  y: day.nur
                })),
                periods: remainingPeriods,
                type: 'half_hourly'
              };


              // Appeler le service de prédiction
              this.predictionService.getPredictionHoraires(request).subscribe(
                (res) => {
                  // Calcul du cumul des prédictions
                  let cumulativeNur = todayData.reduce((sum, day) => sum + day.nur, 0);
                  res.forEach(prediction => {
                    cumulativeNur += prediction.yhat;
                  });


                  resolve(cumulativeNur); // Résoudre la Promise avec la valeur calculée
                },
                (error) => {
                  reject(error); // Rejeter la Promise en cas d'erreur
                }
              );
            } else {
              const errorMessage = 'Aucune donnée disponible pour aujourd\'hui';
              reject(errorMessage); // Rejeter la Promise si aucune donnée n'est disponible
            }
          } else {
            const errorMessage = 'Données des 7 derniers jours invalides ou non disponibles';
            reject(errorMessage); // Rejeter la Promise en cas de données invalides
          }
        },
        (error) => {
          reject(error); 
        }
      );
    });
  }





  getPrediction() {
    this.predict(this.dayRanges, 7).subscribe(
      (res) => {
        this.prediction = res;
      },
      (error) => {
        // Affiche l'erreur dans la console
      }
    );
  }


  loadWeatherData(date: string): void {
    const cacheKey = 'daily+'+this.formatDate(new Date(date),0);
    this.searching = true;
    this.searchingDayRang = true;

    if (this.cacheService.has(cacheKey)) {
      const data:any = this.cacheService.get(cacheKey)?.value;
      this.weatherData = data;
      this.previousDays = data.dayRange.slice(-3);
      this.nur2G=data.nur2G.nur;
      this.nur3G=data.nur3G.nur;
      this.nur4G=data.nur4G.nur;
      this.nur5G=data.nur5G.nur;
      this.appliStyle();
      const sortedDayRanges = data.dayRange ? data.dayRange.sort((a:any, b:any) => {
        const dateA = new Date(a.date as any);
        const dateB = new Date(b.date as any);
        return dateB.getTime() - dateA.getTime();
      }) : [];

      const lastFiveDays = sortedDayRanges.slice(0, 15);
      this.dayRanges = lastFiveDays.reverse();
      //this.getPredictions();
      this.searchingDayRang = false;
      this.readyDayRang = true;
      this.ready = true;
      this.isDataLoaded = true;

      // Attendre que le DOM soit mis à jour
      setTimeout(() => {
        this.scrollToTodayCard();
      }, 100);
      return;
    }

    this.cacheService.cachedRequest(
      cacheKey,
      this.weatherService.getDailyData(date),
      10
    ).subscribe((data:any) => {
      this.weatherData = data;
      this.previousDays = data.dayRange.slice(-3);
      this.nur2G=data.nur2G.nur;
      this.nur3G=data.nur3G.nur;
      this.nur4G=data.nur4G.nur;
      this.nur5G=data.nur5G.nur;
      this.appliStyle();
      const sortedDayRanges = data.dayRange ? data.dayRange.sort((a:any, b:any) => {
        const dateA = new Date(a.date as any);
        const dateB = new Date(b.date as any);
        return dateB.getTime() - dateA.getTime();
      }) : [];

      const lastFiveDays = sortedDayRanges.slice(0, 15);
      this.dayRanges = lastFiveDays.reverse();
      this.getPredictions();
      this.searchingDayRang = false;
      this.readyDayRang = true;
      this.ready = true;
      this.isDataLoaded = true;

      // Attendre que le DOM soit mis à jour
      setTimeout(() => {
        this.scrollToTodayCard();
      }, 100);
    });
  }
  getLast7Days(): string[] {
    const days: string[] = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      // Format 'yyyy-MM-dd', vous pouvez ajuster selon votre backend
      const formattedDate = date.toISOString().split('T')[0];
      days.push(formattedDate);
    }

    return days;
  }

  loadLast7DaysData(): Observable<any[]> {
    const last7Days = this.getLast7Days(); // Obtenez les 7 derniers jours

    // Créez un tableau d'Observables pour chaque appel API
    const observables: Observable<any>[] = last7Days.map(date => {
      return this.nurHourlyService.getDaily30mn(date).pipe(
        map((data: any) => {
          // data est déjà un tableau de documents {id, date, nur, ...}
          return Array.isArray(data) ? data : [];
        }),
        catchError((error: HttpErrorResponse) => {
          return of([]); // En cas d'erreur, retourner un tableau vide
        })
      );
    });

    // Utilisez forkJoin pour attendre que tous les appels API soient terminés
    return forkJoin(observables).pipe(
      map(responses => {
        const allData = ([] as any[]).concat(...responses);
        return allData;
      })
    );
  }


  getProgressHeight(nur: number): number {
    let maxHourlyNur=this.getMaxHourlyNur();
    if(maxHourlyNur<2){
      maxHourlyNur=2;
    }
    return (nur / maxHourlyNur) * 100;
  }
  getMaxHourlyNur(): number {
    const maxNur = Math.max(...this.nurByHour.map(forecast => forecast.nur));
    return maxNur;
  }
  loadData30mn(date:string):void{
    const cacheKey = 'nur30mn+'+this.formatDate(new Date(date),0);
    this.isLoadingHourly = true;
    this.hourlyLoadError = false;
    if (this.cacheService.has(cacheKey)) {
      const cached:any = this.cacheService.get(cacheKey)?.value;
      const currentData = Array.isArray(cached)
        ? cached
        : (cached && Array.isArray(cached.data) ? cached.data : []);
      this.nurByHour = currentData;
      this.isLoadingHourly = false;
      return;
    }
    this.cacheService.cachedRequest(
      cacheKey,
      this.nurHourlyService.getDaily30mn(date),
      10
    ).subscribe(
      (response:any) => {
        const currentData = Array.isArray(response)
          ? response
          : (response && Array.isArray(response.data) ? response.data : []);
        this.nurByHour = currentData;
        this.isLoadingHourly = false;
      },
      (error: HttpErrorResponse) => {
        this.isLoadingHourly = false;
        this.hourlyLoadError = true;
      }
    );
  }
 /*  getFutureDate(i: number): string {
    const today = this.weatherData.today ? new Date(this.weatherData?.today?.date as any) : new Date();
    const futureDate = new Date(today);
    futureDate.setDate(today.getDate() + i);
    return futureDate.toISOString();
  } */

  /**  Récupération des données NUR passée Intervalle 1 mois */

  loadPreviousMonthData(): void {
    const previousMonthDate = new Date();
    previousMonthDate.setMonth(previousMonthDate.getMonth() - 1);
    const previousMonth = previousMonthDate.toISOString().split('T')[0];

    this.weatherService.getDailyData(previousMonth).subscribe(
      (data: NurData) => {
        this.previousMonthData = data;
        this.prepareChartData();
        this.ready = true;
      this.searching = false;
      },
      (error) => {

      }
    );
  }




  /* loadDataAndPrepareCharts(): void {
    forkJoin([
      this.weatherService.getDailyData(this.today),
      this.predictionService.getPredictions({ ds: this.today })
    ]).subscribe(
      ([weatherData, predictions]) => {


        this.weatherData = weatherData;
     
      },
      (error) => {

      }
    );
  } */


  prepareChartData(): void {
    const dayRanges = this.weatherData?.dayRange || [];
    const previousDayRanges = this.previousMonthData?.dayRange || [];

    const currentMonthValues = dayRanges.map(item => ({
      day: new Date(item.date as any).getDate(),
      nur: Math.round(item.nur as any)
    }));

    const previousMonthValues = previousDayRanges.map(item => ({
      day: new Date(item.date as any).getDate(),
      nur: Math.round(item.nur as any)
    }));

    const today = new Date();
    const todayDateNum = today.getDate();

    const maxDays = Math.max(
      ...currentMonthValues.map(item => item.day),
      ...previousMonthValues.map(item => item.day),
      todayDateNum
    );

    const days = Array.from({ length: maxDays }, (_, i) => (i + 1).toString());

    const currentMonthData = days.map(day => {
      const dayNum = parseInt(day, 10);

      if (dayNum > todayDateNum) {
        return null;
      }

      return currentMonthValues.find(item => item.day === dayNum)?.nur ?? null;
    });

    const previousMonthData = days.map(day =>
      previousMonthValues.find(item => item.day === parseInt(day, 10))?.nur ?? null
    );

    this.chartOptions = {
      series: [
        {
          name: "NUR M",
          data: currentMonthData,
          color: '#1E90FF'
        },
        {
          name: "NUR M-1",
          data: previousMonthData,
          color: '#00E396'
        }
      ],
      chart: {
        type: "area", // Keep "area" type for the filled look
        height: 350,
        toolbar: {
          show: false
        }
      },
      stroke: {
        curve: 'smooth',
        width: 3
      },
      markers: {
        size: 0, // Set size to 0 to remove markers
        hover: {
          size: 0 // Ensures no markers appear on hover either
        }
      },
      xaxis: {
        categories: days,
        labels: {
          style: {
            colors: '#555'
          }
        }
      },
      yaxis: {
        min: 0,
        max: 400,
        tickAmount: 8,
        labels: {
          formatter: (value: number) => value.toFixed(0),
          style: {
            colors: '#555'
          }
        }
      },
      tooltip: {
        enabled: true,
        followCursor: false,
        intersect: true,
        y: {
          formatter: (val: number) => val.toFixed(0)
        }
      },
      title: {
        text: "Comparaison des Valeurs NUR M et NUR M-1",
        align: "center",
        style: {
          fontSize: '14px'
        }
      },
      fill: {
        type: 'gradient', // Keep the gradient fill for a smooth filled effect
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.4, // Adjust opacity for a more subtle gradient
          opacityTo: 0.05,
          stops: [0, 100]
        }
      },
      grid: {
        borderColor: '#f1f1f1',
        xaxis: {
          lines: {
            show: false
          }
        }
      }
    };
  }
  private formatDate(baseDate: Date, offset: number): string {
    const newDate = new Date(baseDate);
    newDate.setDate(baseDate.getDate() + offset);
    return newDate.toISOString().split('T')[0];
  }


  formatNumber(value: number | undefined): string {
    if (value === undefined || value === null) {
      return 'N/A';
    }
    if(value < 0){
      
      value = - value
    }
    

    return value.toFixed(1);
  }


  formatsDate(date: string | undefined): string {
    if (!date) {
      return 'Date non disponible';
    }
    
    const d = new Date(date);
    const weekdays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const weekday = weekdays[d.getDay()];
    const day = d.getDate();
    
    return `${weekday}. ${day}`;
  }




  format(nombre:any){
    return nombre.toFixed(2)
  }

  private reinitializeDataTable(): void {
    const table = $('#top-hs-table').DataTable();
    if (table) {
      table.clear().destroy();
    }
    setTimeout(() => {
      $('#top-hs-table').DataTable(this.dtOptions);
    }, 100);
  }

  chatbotVisible = false;

  toggleChatbot() {
    this.chatbotVisible = !this.chatbotVisible;
  }
  round(n:number):number{
    return Math.round(n * 100) / 100;
  }
  forcastDate(d:any){
    const date = new Date(d)
    const hours = String(date.getHours()).padStart(2, '0')
    const min = String(date.getMinutes()).padStart(2, '0')
    return `${hours}:${min}`
  }

  buildChart(data:any){
    const generateFullDayTimes = () => {
      const times = [];
      for (let hour = 0; hour < 24; hour++) {
        const hourStr = hour.toString().padStart(2, '0');
        times.push(`${hourStr}:00`, `${hourStr}:30`);
      }
      return times;
    };
    const generateFullDayMonth = () => {
      const times = [];
      for (let hour = 1; hour <= 31; hour++) {
        times.push(String(hour));
      }
      return times;
    };

    const mapNurData = (fullTimes: string[], nurData: any[]) => {
      const nurMap: any = {};

      nurData.forEach((d: any) => {
        const timeKey =
          new Date(d.date).getHours().toString().padStart(2, '0') +
          ':' +
          new Date(d.date).getMinutes().toString().padStart(2, '0');
        nurMap[timeKey] = d.nur;
      });

      return fullTimes.map(time => nurMap[time] || 0);
    };
    const mapNurDataMonth = (fullTimes: string[], nurData: any[]) => {
      const nurMap: any = {};
      nurData.forEach((d: any) => {
        const timeKey = String(new Date(d.date).getDate());
        nurMap[timeKey] = parseFloat(d.nur.toFixed(1));
      });

      return fullTimes.map(time => nurMap[time] || 0);
    };
    const fullDayTimes = generateFullDayTimes();
    const nurValsExclus = mapNurData(fullDayTimes, data.nurByHourExclus);
    const nurHourLastDay = mapNurData(fullDayTimes, data.lastNurByday);
    this.chartDays = {
      title: 'Evolution NUR JOUR',
      xlabel: 'Heures',
      name1: 'NUR JOUR',
      name2: 'NUR JOUR-1',
      dates: fullDayTimes,
      nur: nurValsExclus,
      nur2: nurHourLastDay,
      colors: ['#f39c12', '#3498db'],
      seuil: data.seuil,
      buttons: [
        { label: 'Jour', view: 'day' },
        { label: 'Semaine', view: 'week' },
        { label: 'Mois', view: 'month' },
        { label: 'Année', view: 'year' },
      ]
  };
  
    this.showChart = true
  }
 
  
  

  setChartView(view: string, event: Event): void {
    this.isLoadingChart = true;
    this.chartLoadError = false;
    this.currentView = view;
    this.isLoadingChart = true;

    
    const buttons = document.querySelectorAll('.button-group button');
    buttons.forEach(button => button.classList.remove('active'));
    
    const clickedButton = event.target as HTMLElement;
    clickedButton.classList.add('active');

    switch (view) {
      case 'month':
        this.loadMonthlyData(this.currentDate);
        
        break;
      case 'day':
        this.loadDailyEvolution(this.today);
        break;
      case 'week':
        this.loadWeeklyData(this.currentDate);
        
        break;
      case 'year':
        this.loadYearlyData(this.currentDate);
        this.loadYearlyWeekData(this.currentDate);
        
        
        break;
      default:
        console.warn("Vue non prise en charge :", view);
    }    
  }

  loadWeeklyData(date: string): void {
    const cacheKey = 'nurWeek+'+this.formatDate(new Date(date),0);
    if (this.cacheService.has(cacheKey)) {
      const data:any = this.cacheService.get(cacheKey)?.value;
      this.buildWeeklyChart(data);
      this.isLoadingChart = false;
      return;
    } 
    this.cacheService.cachedRequest(
      cacheKey,
      this.weatherService.getEvolutionDataSemaine(date,'week'),
      10
    ).subscribe(
      (response: any) => {
        const filteredData = this.filterDuplicateDates(response.data);
        response.data = filteredData;
        this.buildWeeklyChart(response);
        this.isLoadingChart = false;
      },
      (error: HttpErrorResponse) => {
        this.isLoadingChart = false;
        this.chartLoadError = true;
      }
    );
  }
  loadYearlyData(date: string): void {
    const cacheKey = 'nurYear+'+this.formatDate(new Date(date),0);
    if (this.cacheService.has(cacheKey)) {
      const data:any = this.cacheService.get(cacheKey)?.value;
      this.buildYearlyChart(data);
      this.isLoadingChart = false;
      return;
    }
    this.cacheService.cachedRequest(
      cacheKey,
      this.weatherService.getEvolutionData(date, 'Annee'),
      10
    ).subscribe(
      (response: any) => {
        this.buildYearlyChart(response);
        this.isLoadingChart = false;
      },
      (error: HttpErrorResponse) => {
        this.isLoadingChart = false;
        this.chartLoadError = true;
      }
    );
  }
  loadYearlyWeekData(date: string): void {
    const cacheKey = 'nurYearWeek+'+this.formatDate(new Date(date),0);
    if (this.cacheService.has(cacheKey)) {
      const data:any = this.cacheService.get(cacheKey)?.value;
      console.log('📦 [loadYearlyWeekData] Données depuis le cache:', data);
      this.buildYearlyWeekChart(data);
      this.isLoadingChart = false;
      return;
    }
    console.log('🔍 [loadYearlyWeekData] Appel endpoint avec date:', date);
    this.cacheService.cachedRequest(
      cacheKey,
      this.weatherService.getEvolutionData(date, 'Annee-Week'),
      10
    ).subscribe(
      (response: any) => {
        console.log('✅ [loadYearlyWeekData] Réponse de l\'endpoint:', response);
        console.log('📊 [loadYearlyWeekData] Type de réponse:', typeof response);
        console.log('📊 [loadYearlyWeekData] Structure de la réponse:', JSON.stringify(response, null, 2));
        this.buildYearlyWeekChart(response);
        this.isLoadingChart = false;
      },
      (error: HttpErrorResponse) => {
        this.isLoadingChart = false;
        this.chartLoadError = true;
      }
    );
  }
  

  filterDuplicateDates(data: any[]): any[] {
    const dateMap = new Map();
    
    data.forEach(item => {
      const dateKey = new Date(item.date).toISOString().split('T')[0];
      const existingItem = dateMap.get(dateKey);
      
      if (!existingItem || item.nur > existingItem.nur) {
        dateMap.set(dateKey, item);
      }
    });

    return Array.from(dateMap.values());
  }

  buildYearlyChart(response: any): void {
    const monthOfYear = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const data = response.data.map((item: any) => parseFloat(item.nur.toFixed(1)));
    const lastData = response.lastData.map((item: any) => parseFloat(item.nur.toFixed(1)));
    this.chartYear = {
      title: 'Evolution NUR ANNÉE',
      xlabel: 'Mois',
      name1: 'NUR ANNÉE',
      name2: 'NUR ANNÉE-1',
      dates: monthOfYear,
      nur: data,
      nur2: lastData,
      colors: ['#f39c12', '#3498db']
    };
    this.showChart = true;
  }
  buildYearlyWeekChart(response: any): void {
    const weekOfYear =   Array.from({ length: 52 }, (_, i) => `S${i + 1}`);
    const data = response.data.map((item: any) => parseFloat(item.nur.toFixed(1)));
    const lastData = response.lastData.map((item: any) => parseFloat(item.nur.toFixed(1)));
    this.chartYearWeek = {
      title: 'Evolution NUR ANNÉE',
      xlabel: 'Semaine',
      name1: 'NUR ANNÉE',
      name2: 'NUR ANNÉE-1',
      dates: weekOfYear,
      nur: data,
      nur2: lastData,
      seuil:300,
      colors: ['#f39c12', '#3498db']
    };
    this.showChart = true;
  }


  buildWeeklyChart(response: any): void {
    interface WeekDataResponse {
      date: string;
      id: string;
      nur?: number;
    }
  
    interface WeekData {
      date: string;
      displayDate: string;
      value: number;
    }
  
    const formatDateString = (dateStr: string): string => {
      const date = new Date(dateStr);
      return (
        date
          .toLocaleDateString('fr-FR', { weekday: 'long' })
          .charAt(0)
          .toUpperCase() +
        date.toLocaleDateString('fr-FR', { weekday: 'long' }).slice(1)
      );
    };
  
    const currentWeekData: WeekData[] = Array.isArray(response.data)
    ? response.data
        .map((d: WeekDataResponse) => ({
          date: d.date,
          displayDate: formatDateString(d.date),
          value: parseFloat((d.nur || 0).toFixed(1)), // Arrondi à 1 décimale
        }))
        .sort((a: WeekData, b: WeekData) => new Date(a.date).getTime() - new Date(b.date).getTime())
    : [];
  
    const lastWeekData: WeekData[] = Array.isArray(response.lastData)
    ? response.lastData
        .map((d: WeekDataResponse) => ({
          date: d.date,
          displayDate: formatDateString(d.date),
          value: parseFloat((d.nur || 0).toFixed(1)), // Arrondi à 1 décimale
        }))
        .sort((a: WeekData, b: WeekData) => new Date(a.date).getTime() - new Date(b.date).getTime())
    : [];
  
  
    const allDates = new Set([
      ...currentWeekData.map(d => d.displayDate),
      ...lastWeekData.map(d => d.displayDate),
    ]);
  
    const joursSemaine = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    
    const days: string[] = Array.from(allDates).sort(
      (a, b) => joursSemaine.indexOf(a) - joursSemaine.indexOf(b)
    );
  
    const currentValues = days.map(day => {
      const found = currentWeekData.find(d => d.displayDate === day);
      return found ? found.value : 0;
    });
  
    const previousValues = days.map(day => {
      const found = lastWeekData.find(d => d.displayDate === day);
      return found ? found.value : 0;
    });
  
    const maxValue = Math.max(
      ...currentValues.filter(v => v !== 0),
      ...previousValues.filter(v => v !== 0),
      1
    );
  
    const avgCurrent = currentValues.length > 0
      ? currentValues.reduce((sum, val) => sum + val, 0) / currentValues.length
      : 0;
  
    const avgPrevious = previousValues.length > 0
      ? previousValues.reduce((sum, val) => sum + val, 0) / previousValues.length
      : 0;
  
    this.chartWeek = {
      title: 'Évolution NUR Semaine',
      xlabel: 'Jours',
      name1: 'Semaine actuelle',
      name2: 'Semaine précédente',
      dates: days,
      nur: currentValues,
      nur2: previousValues,
      colors: ['#f39c12', '#3498db'],
      stats: {
        maxValue: maxValue.toFixed(1),
        avgCurrent: avgCurrent.toFixed(1),
        avgPrevious: avgPrevious.toFixed(1),
      },
      yaxis: {
        labels: {
          formatter: (value: number) => value.toFixed(1), 
        },
        min: 0,
        tickAmount: 5, 
      }
    };
    this.showChart = true;
  }

  loadDailyEvolution(date: string): void {
    const cacheKey = 'nurDay+' + this.formatDate(new Date(date), 0);
    if (this.cacheService.has(cacheKey)) {
      const data: any = this.cacheService.get(cacheKey)?.value;
      this.buildDailyEvolutionChart(data);
      return;
    }

    this.cacheService.cachedRequest(
      cacheKey,
      this.weatherService.getEvolutionDataJour(date),
      10
    ).subscribe(
      (response: any) => {
        this.buildDailyEvolutionChart(response);
      },
      (error: HttpErrorResponse) => {
        this.isLoadingChart = false;
        this.chartLoadError = true;
      }
    );
  }

  private buildDailyEvolutionChart(response: any): void {
    const currentData: any[] = Array.isArray(response?.data) ? response.data : [];
    const previousData: any[] = Array.isArray(response?.lastData) ? response.lastData : [];

    const generateHalfHourTimes = (): string[] => {
      const times: string[] = [];
      for (let h = 0; h < 24; h++) {
        const hh = String(h).padStart(2, '0');
        times.push(`${hh}:00`);
        times.push(`${hh}:30`);
      }
      return times;
    };

    const mapNurData = (times: string[], nurData: any[]): number[] => {
      const nurMap: Record<string, number> = {};
      nurData.forEach((d: any) => {
        const dateStr: string | undefined = d?.date;
        if (!dateStr || typeof dateStr !== 'string') return;
        const timeKey = dateStr.includes('T') ? dateStr.split('T')[1].substring(0, 5) : '';
        if (!timeKey) return;
        nurMap[timeKey] = parseFloat((d?.nur ?? 0).toFixed(1));
      });
      return times.map(t => nurMap[t] ?? 0);
    };

    const fullTimes = generateHalfHourTimes();
    const nurVals = mapNurData(fullTimes, currentData);
    const nurValsPrev = mapNurData(fullTimes, previousData);

    this.chartDays = {
      title: 'Evolution NUR JOUR',
      xlabel: 'Heures',
      name1: 'NUR JOUR',
      name2: 'NUR JOUR-1',
      dates: fullTimes,
      nur: nurVals,
      nur2: nurValsPrev,
      colors: ['#f39c12', '#3498db'],
      seuil: response?.seuil,
      buttons: [
        {label: 'Jour', view: 'day'},
        {label: 'Semaine', view: 'week'},
        {label: 'Mois', view: 'month'},
        {label: 'Année', view: 'year'},
      ],
    };

    this.showChart = true;
    this.isLoadingChart = false;
    this.chartLoadError = false;
  }

  loadMonthlyData(date: string): void {
    const cacheKey = 'nurMonth+'+this.formatDate(new Date(date),0);
    if (this.cacheService.has(cacheKey)) {
      const data:any = this.cacheService.get(cacheKey)?.value;
      this.buildMonthlyChart(data);
      this.isLoadingChart = false;
      return;
    } 
    this.cacheService.cachedRequest(
      cacheKey,
      this.weatherService.getEvolutionDataMois(date, 'month'),
      10
    ).subscribe(
      (response: any) => {
        this.buildMonthlyChart(response);
        this.isLoadingChart = false;
      },
      (error: HttpErrorResponse) => {
        this.isLoadingChart = false;
        this.chartLoadError = true;
      }
    );
  }
  buildMonthlyChart(response: any): void {
    console.log(' [buildMonthlyChart] Response complète:', response);
    console.log(' [buildMonthlyChart] response.data:', response.data);
    console.log(' [buildMonthlyChart] response.data.length:', response.data.length);
    console.log(' [buildMonthlyChart] Dernier élément (index ' + (response.data.length - 1) + '):', response.data[response.data.length - 1]);
    console.log(' [buildMonthlyChart] response.lastData:', response.lastData);
    console.log('📊 [buildMonthlyChart] response.lastData:', response.lastData);

    const generateMonthDays = () => {
      const currentDate = new Date(response.data[0]?.date || this.currentDate);
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      console.log('📅 [generateMonthDays] Année:', year, 'Mois:', month + 1, 'Jours dans le mois:', daysInMonth);
      return Array.from({length: daysInMonth}, (_, i) => (i + 1).toString());
    };

    const mapMonthlyData = (days: string[], nurData: any[]) => {
      const nurMap: any = {};

      nurData.forEach((d: any, index: number) => {
        // Extraire le jour directement de la chaîne pour éviter les problèmes de timezone
        const dateStr = d.date.split('T')[0]; // Format: YYYY-MM-DD
        const day = dateStr.split('-')[2]; // Extraire le jour (DD)
        const dayKey = parseInt(day, 10).toString();
        const nurValue = parseFloat(d.nur.toFixed(1));

        console.log(`📌 [mapMonthlyData] Index ${index}: date="${d.date}" → dateStr="${dateStr}" → day="${day}" → dayKey="${dayKey}" → nur=${nurValue}`);

        // Gérer les doublons : garder la valeur la plus élevée
        if (nurMap[dayKey] === undefined || nurValue > nurMap[dayKey]) {
          nurMap[dayKey] = nurValue;
          console.log(`   ✅ Valeur assignée pour le jour ${dayKey}: ${nurValue}`);
        } else {
          console.log(`   ⚠️ Doublon ignoré pour le jour ${dayKey}: ${nurValue} (actuel: ${nurMap[dayKey]})`);
        }
      });

      console.log('🗺️ [mapMonthlyData] nurMap final:', nurMap);

      const mappedData = days.map(day => {
        const value = nurMap[day] || 0;
        console.log(`   📍 Jour ${day} → Valeur: ${value}`);
        return value;
      });

      return mappedData;
    };

    const days = generateMonthDays();
    console.log('📆 [buildMonthlyChart] Days array:', days);

    const currentMonthData = mapMonthlyData(days, response.data || []);
    console.log('📈 [buildMonthlyChart] currentMonthData:', currentMonthData);

    const previousMonthData = mapMonthlyData(days, response.lastData || []);
    console.log('📉 [buildMonthlyChart] previousMonthData:', previousMonthData);



    this.chartMonth = {
      title: 'Evolution NUR MOIS',
      xlabel: 'Jours du mois',
      name1: 'NUR MOIS',
      name2: 'NUR MOIS-1',
      dates: days,
      nur: currentMonthData,
      nur2: previousMonthData,
      colors: ['#f39c12', '#3498db']
    };

    console.log('✅ [buildMonthlyChart] chartMonth final:', this.chartMonth);

    this.showChart = true;
  }

  predict(dayRanges: DayRange[], periods: number): Observable<any> {

    const request = {
      data: dayRanges.map(day => ({ ds: day.date, y: day.nur })),
      periods: periods
    };

    return this.predictionService.getPredictions(request);
  }

  private scrollToTodayCard(): void {
    const todayCard = document.querySelector('.weather-scroll-container .card.highlighted-card');
    const container = document.querySelector('.weather-scroll-container');

    if (todayCard && container) {
      const containerRect = container.getBoundingClientRect();
      const cardRect = todayCard.getBoundingClientRect();
      const scrollLeft = (todayCard as HTMLElement).offsetLeft - (containerRect.width / 2) + (cardRect.width / 2);

      container.scrollTo({
        left: scrollLeft,
        behavior: 'smooth'
      });

      todayCard.classList.add('focus-animation');
      setTimeout(() => {
        todayCard.classList.remove('focus-animation');
      }, 1500);
    } else {
      setTimeout(() => {
        this.scrollToTodayCard();
      }, 100);
    }
  }

  private highlightTodayCard(): void {
    const todayCard = document.querySelector('.highlighted-card');
    if (todayCard) {
      todayCard.classList.add('focus-animation');
      setTimeout(() => {
        todayCard.classList.remove('focus-animation');
      }, 1500);
    }
  }

  loadRegionsData() {
    this.loadingRegions = true;
    const todayDate = new Date().toISOString().split('T')[0];
    
    this.nurRegionsService.getMap(todayDate).subscribe({
      next: (data: any) => {
        if (data && data.hourly && data.hourly.regions) {
          const regions = data.hourly.regions;
          const categories = regions.map((region: any) => region.region.name);
          const nur2gData = regions.map((region: any) => region.nur2g);
          const nur3gData = regions.map((region: any) => region.nur3g);
          const nur4gData = regions.map((region: any) => region.nur4g);
          const nur5gData = regions.map((region: any) => region.nur5g);

          this.regionsChartOptions = {
            ...this.regionsChartOptions,
            series: [
              { name: "NUR 2G", data: nur2gData },
              { name: "NUR 3G", data: nur3gData },
              { name: "NUR 4G", data: nur4gData },
              { name: "NUR 5G", data: nur5gData }
            ],
            xaxis: {
              ...this.regionsChartOptions.xaxis,
              categories: categories
            }
          };

          // Forcer la détection des changements
          this.cdr.detectChanges();
        }
        this.loadingRegions = false;
      },
      error: (error: HttpErrorResponse) => {
        console.error('Erreur lors du chargement des données des régions:', error);
        this.loadingRegions = false;
      }
    });
  }

  formatYAxisLabel(val: number): string {
    return val.toFixed(0);
  }

  // Méthode pour scroller vers une carte spécifique
  scrollToChart(index: number) {
    this.chartPageIndex = index;
    this.hasUserSwiped = true;
    
    // Utiliser setTimeout pour s'assurer que le DOM est prêt
    setTimeout(() => {
      const container = document.querySelector('.chart-scroll-container') as HTMLElement;
      if (container) {
        const chartItems = container.querySelectorAll('.chart-item');
        if (chartItems.length > index) {
          // Calculer la position exacte
          const targetElement = chartItems[index] as HTMLElement;
          const scrollPosition = targetElement.offsetLeft - (container.offsetWidth - targetElement.offsetWidth) / 2;
          
          // Effectuer le défilement
          container.scrollTo({
            left: scrollPosition,
            behavior: 'smooth'
          });
          
          console.log(`Scrolling to chart ${index}, position: ${scrollPosition}px`);
        }
      }
    }, 50);
  }

  // Détection du défilement pour mettre à jour l'indicateur
  onChartScroll() {
    const container = document.querySelector('.chart-scroll-container') as HTMLElement;
    if (!container) return;
    
    // Marquer que l'utilisateur a effectué un défilement
    this.hasUserSwiped = true;
    
    const scrollLeft = container.scrollLeft;
    const itemWidth = container.offsetWidth * 0.9; // 90% de la largeur du conteneur
    const index = Math.round(scrollLeft / itemWidth);
    
    if (this.chartPageIndex !== index && index >= 0 && index <= 1) {
      console.log(`Scroll detected: ${scrollLeft}px, new index: ${index}`);
      this.chartPageIndex = index;
      
      // Retour haptique sur mobile si disponible
      if (navigator.vibrate) {
        navigator.vibrate(10);
      }
      
      this.cdr.detectChanges();
    }
  }

  // Personnaliser la taille du graphique selon l'orientation
  adjustChartSize() {
    const isLandscape = window.innerWidth > window.innerHeight;
    if (this.regionsChartOptions && this.regionsChartOptions.chart) {
      const height = isLandscape ? 280 : 320;
      this.regionsChartOptions.chart.height = height;
      
      // Rafraîchir le graphique après un court délai
      if (this.regionsChart) {
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 50);
      }
    }
  }
}
