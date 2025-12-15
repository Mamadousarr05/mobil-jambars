import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, forkJoin} from 'rxjs';
import {map} from 'rxjs/operators';
import {NurbService} from 'src/app/services/services/nurb.service';
import {NurData} from '../models/nur_data.model';


@Injectable({
  providedIn: 'root'
})
export class WeatherDataService {


  constructor(private http: HttpClient, private nurbService: NurbService) { }

  getDailyData(date: string): Observable<NurData> {
    // Utiliser les 3 endpoints optimisés côté backend et
    // reconstruire la forme agrégée attendue par le front.
    const requestedDate = date;
    const target = new Date(requestedDate);
    const year = target.getFullYear();
    const month = String(target.getMonth() + 1).padStart(2, '0');
    const day = String(target.getDate() - 1).padStart(2, '0');
    const yesterday = `${year}-${month}-${day}`;

    return forkJoin({
      today: this.getDailyValue(requestedDate),
      techno: this.getDailyTechno(requestedDate),
      dayRange: this.getDailyHistory(yesterday, 30),
    }).pipe(
      map(({today, techno, dayRange}) => {
        // Conserver la forme de l'ancien endpoint agrégé:
        // { today, dayRange, nur2G, nur3G, nur4G, nur5G }
        return {
          today,
          dayRange,
          nur2G: techno?.nur2G ?? null,
          nur3G: techno?.nur3G ?? null,
          nur4G: techno?.nur4G ?? null,
          nur5G: techno?.nur5G ?? null,
        } as any;
      }),
    );
  }
  getTopData(date: string): Observable<NurData> {
    const url = `nurT/30mn/mail/${date}`;
    return this.nurbService.get(url);
  }

  get5gHs(date: string): Observable<NurData> {
    const url = `nurT/5ghs/${date}`;
    return this.nurbService.get(url);
  }

  getEvolutionDataMois(date: string, type: string): Observable<NurData> {
    const url = `mobile/nurT-optimized/evolution/Mois/${date}`;
    return this.nurbService.get(url);
  }
  getEvolutionDataSemaine(date: string, type: string): Observable<NurData> {
    const url = `mobile/nurT-optimized/evolution/Semaine/${date}`;
    return this.nurbService.get(url);
  }
  getEvolutionData(date: string, type: string): Observable<NurData> {
    const url = `mobile/nurT-optimized/evolution/${type}/${date}`;
    return this.nurbService.get(url);
  }

  getEvolutionDataJour(date: string): Observable<NurData> {
    const url = `mobile/nurT-optimized/evolution/Jour/${date}`;
    return this.nurbService.get(url);
  }

  // --- Endpoints optimisés NUR ---

  private getDailyValue(date: string): Observable<any> {
    const url = `mobile/nurT-optimized/daily/value/${date}`;
    return this.nurbService.get(url);
  }

  private getDailyTechno(date: string): Observable<any> {
    const url = `mobile/nurT-optimized/daily/techno/${date}`;
    return this.nurbService.get(url);
  }

  private getDailyHistory(date: string, days: number): Observable<any[]> {
    const url = `mobile/nurT-optimized/daily/history/${date}/${days}`;
    return this.nurbService.get(url);
  }
}
