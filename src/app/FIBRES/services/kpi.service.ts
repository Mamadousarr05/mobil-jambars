import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FibreService } from 'src/app/services/services/fibre.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class KpiService {

  constructor(private fibreService: FibreService) { }
  
  public getAllStatistiqueKpi() {
    return this.fibreService.get("/hitdocuments/statistiques")
  }

  public getAllDensificationKpi() {
    return this.fibreService.get("/statistiques/densifications")
  }

  public getAllHitDocuments() {
    return this.fibreService.get(`/hitdocuments`);
  }

  public getNro() {
    return this.fibreService.get(`/hitdocuments/nro`);
  }

}
