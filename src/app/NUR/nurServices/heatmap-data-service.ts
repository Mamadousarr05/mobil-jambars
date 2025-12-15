import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { formatDate } from '@angular/common';
import { Site } from '../models/site.model';
import { environment } from 'src/environments/environment.prod';
import { NurbService } from 'src/app/services/services/nurb.service';


export interface HeatmapModel {
  daysRange: DaysRange[][];
  daysRangeExclus: any[][];
}

export interface DaysRange {
  date: string;
  nur: number;
}

@Injectable({
  providedIn: 'root'
})
export class HeatmapDataService {

  constructor(private http: HttpClient,  private nurbService: NurbService) { }

 
  getHeatmapData(): Observable<any> {
    const today = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    const url = `mobile/nurT-optimized/heatmap/${today}`;

    return this.nurbService.get(url).pipe(
      map(response => {
        return response;
      })
    );
  }
  getSimulateur(heure:any): Observable<Site[]> {
    const min = heure * 60;
    const url = `mobile/nurT/simulateur/${min}`;

    return this.nurbService.get(url).pipe(
      map(response => {
        return response;
      })
    );
  }
}
