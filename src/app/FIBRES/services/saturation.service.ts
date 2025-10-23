import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FibreService } from 'src/app/services/services/fibre.service';
import { Saturation } from '../models/saturation';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SaturationService {

  constructor(private fibreService: FibreService, private httpClient:HttpClient) { }

  
   getClientNearby(lon: number, lat: number): Observable<Saturation[]> {
        return this.fibreService.get(`/client_proches?lon=${lon}&lat=${lat}`);
      }
}
