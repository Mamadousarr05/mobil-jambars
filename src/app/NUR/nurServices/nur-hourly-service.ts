import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { NurbService } from 'src/app/services/services/nurb.service';
import { NurData } from '../models/nur_data.model';

@Injectable({
  providedIn: 'root'
})
export class NurHourlyService {

  constructor(private nurbService: NurbService) {}

  getDaily30mn(date: string): Observable<NurData> {
    const url = `mobile/nurT-optimized/daily/all/${date}`;
    return this.nurbService.get(url);
  }
}
