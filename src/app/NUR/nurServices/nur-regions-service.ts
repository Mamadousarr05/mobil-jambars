import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NurRegion } from '../models/nur_regions';
import { environment } from 'src/environments/environment.prod';
import { NurbService } from 'src/app/services/services/nurb.service';


@Injectable({
  providedIn: 'root'
})
export class NurRegionsService {

  constructor(private http: HttpClient, private nurbService: NurbService) {}

  getDailyData(date: string): Observable<NurRegion> {
    const url = `mobile/nurT/daily/${date}`;
    return this.nurbService.get(url);
  }
}
