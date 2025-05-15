import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NurData } from '../models/nur_data.model';
import { environment } from 'src/environments/environment.prod';
import { NurbService } from 'src/app/services/services/nurb.service';


@Injectable({
  providedIn: 'root'
})
export class WeatherDataService {


  constructor(private http: HttpClient, private nurbService: NurbService) {}

  getDailyData(date: string): Observable<NurData> {
    const url = `mobile/nurT/daily/${date}`;
    return this.nurbService.get(url);
  }
  getTopData(date: string): Observable<NurData> {
    const url = `nurT/30mn/mail/${date}`;
    return this.nurbService.get(url);
  }
  get5gHs(date:string):Observable<NurData>{
    const url = `nurT/5ghs/${date}`;
    return this.nurbService.get(url);
  }
  getDaily30mn(date: string): Observable<NurData> {
    const url = `nurT/30mn/mail/${date}`;
    return this.nurbService.get(url);
  }
  getEvolutionDataMois(date: string, type: string): Observable<NurData> {
    const url = `mobile/nurT/evolution/Mois/${date}`;
    return this.nurbService.get(url);
  }
  getEvolutionDataSemaine(date: string, type: string): Observable<NurData> {
    const url = `mobile/nurT/evolution/Semaine/${date}`;
    return this.nurbService.get(url);
  }
  getEvolutionData(date: string, type: string): Observable<NurData> {
    const url = `mobile/nurT/evolution/${type}/${date}`;
    return this.nurbService.get(url);
  }
}
