import { Component, OnInit } from '@angular/core';
import { WeatherDataService } from '../nurServices/nur-data-services';
import { NurData } from '../models/nur_data.model';
import { HttpErrorResponse } from '@angular/common/http';
import { QuestionService } from '../nurServices/chatbot-service';
import { NAV_MENU_NUR } from 'src/app/constantes/cons';


interface QuickDate {
  label: string;
  date: Date;
  day: string;
}

@Component({
  selector: 'app-nur-sites',
  templateUrl: './nur-sites.component.html',
  styleUrls: ['./nur-sites.component.scss'],
})
export class NurSitesComponent implements OnInit {
  navMenu = NAV_MENU_NUR;
  weatherData = new NurData();
  searching = false;
  buttons:string[]=["Prédictions", "Top 25", "5G"]
  texts:string[]=["Prédiction NUR/Sites", "Top 25 Sites HS", "Cellules 5G indisponibles"]
  currentText:string= this.texts[0]
  currentView:String = "Prédictions"
  today = this.formatDateToISO(new Date());
  data5g:any[]=[]
  dataPredict:any[]=[]
  
  selectedDate = this.today;
  skeletonArray = Array(5); 
  showDatePicker = false;
  selectedQuickDate: string | null = "Aujourd'hui";
  quickDates: QuickDate[] = [];

  constructor(private weatherService: WeatherDataService, private questionService:QuestionService) {
    this.initializeQuickDates();
  }

  ngOnInit(): void {
    this.statement(this.today)
  }

  initializeQuickDates() {
    const today = new Date();
    const dates = [];
    
    for (let i = 4; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      
      let label: string;
      switch (i) {
        case 0:
          label = "Aujourd'hui";
          break;
        case 1:
          label = "Hier";
          break;
        case 2:
          label = "Avant-hier";
          break;
        default:
          label = `Il y a ${i} jours`;
      }

      dates.push({
        label,
        date: date,
        day: this.formatDay(date)
      });
    }
    
    this.quickDates = dates;
  }

  getWeekday(date: Date): string {
    const weekdays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    return weekdays[date.getDay()];
  }

  formatDay(date: Date): string {
    return date.getDate().toString().padStart(2, '0');
  }

  loadTopData(date: string): void {
    this.searching = true;
    this.weatherService.getDailyData(date).subscribe({
      next: (data: NurData) => {
        this.weatherData = data;
        this.searching = false; 
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error loading weather data:', error);
      },
    });
  }
  load5gHs(date:string):void {
    this.searching = true;
    this.weatherService.get5gHs(date).subscribe({
      next: (data: any) => {
        this.data5g = data
        this.searching = false; 
        
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error loading 5g data:', error);
      },
    });
  }


  onDateChange(): void {
    this.statement(this.selectedDate)
    
  }

  setView(button:string){
    this.currentView = button
    this.currentText = this.texts[this.buttons.findIndex(val=>val == button)]
    this.statement(this.selectedDate)

  }

  format(value?: number): string {
    return value?.toFixed(2) ?? '0.00';
  }
  formatDateToISO(date: Date): string {
    const pad = (num: number) => num.toString().padStart(2, '0');
    
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1); // Mois commence à 0
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
  
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  loadPrediction(date:any){
    this.questionService.getPredictions(date).subscribe({
      next: (data: any) => {
        this.dataPredict = data
        this.searching = false; 
        
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error loading predictions data:', error);
      },
    });
  }

  statement(date:any){
    switch (this.currentView) {
      case this.buttons[0]:
        this.loadPrediction(date)
        break;
      case this.buttons[1]:
        this.loadTopData(date);
        break;
      case this.buttons[2]:
        this.load5gHs(date)    
        break;
    
      default:
        break;
    }
  }

  toggleDatePicker() {
    this.showDatePicker = !this.showDatePicker;
  }

  setQuickDate(quickDate: QuickDate) {
    this.selectedQuickDate = quickDate.label;
    this.selectedDate = this.formatDateForInput(quickDate.date);
    this.onDateChange();
  }

  isSelectedQuickDate(quickDate: QuickDate): boolean {
    return this.selectedQuickDate === quickDate.label;
  }

  setToday() {
    const today = new Date();
    this.selectedDate = this.formatDateForInput(today);
    this.onDateChange();
  }

  setYesterday() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    this.selectedDate = this.formatDateForInput(yesterday);
    this.onDateChange();
  }

  setDayBeforeYesterday() {
    const dayBeforeYesterday = new Date();
    dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);
    this.selectedDate = this.formatDateForInput(dayBeforeYesterday);
    this.onDateChange();
  }

  private formatDateForInput(date: Date): string {
    return date.toISOString().slice(0, 16); // Format YYYY-MM-DDTHH:mm
  }
}
