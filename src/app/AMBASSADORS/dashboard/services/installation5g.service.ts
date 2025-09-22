import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QosAmbassadorsService } from './qos-ambassadors.service';
import { Installation5G, Installation5GCreateRequest } from '../models/installation5g.model';

@Injectable({
  providedIn: 'root'
})
export class Installation5GService {
  
  constructor(private qosAmbassadorsService: QosAmbassadorsService) {}

  getInstallations5G(): Observable<Installation5G[]> {
    return this.qosAmbassadorsService.get('/tunnel5gs');
  }

  getInstallationsByAmbassadorId(ambassadorId: string): Observable<Installation5G[]> {
    return this.qosAmbassadorsService.get(`/ambassadors/${ambassadorId}/tunnel5gs`);
  }

  getInstallation5GById(id: string): Observable<Installation5G> {
    return this.qosAmbassadorsService.get(`/tunnel5gs/${id}`);
  }

  createInstallation5G(installation: Installation5GCreateRequest): Observable<Installation5G> {
    return this.qosAmbassadorsService.post('/tunnel5gs', installation);
  }

  updateInstallation5G(id: string, installation: Partial<Installation5G>): Observable<Installation5G> {
    return this.qosAmbassadorsService.put('/tunnel5gs', id, installation);
  }

  deleteInstallation5G(id: string): Observable<void> {
    return this.qosAmbassadorsService.delete('/tunnel5gs', id);
  }

  getInstallationsByDateRange(startDate: string, endDate: string): Observable<Installation5G[]> {
    return this.qosAmbassadorsService.get(`/tunnel5gs?start_date=${startDate}&end_date=${endDate}`);
  }

  getInstallationsByEligibility(eligible: boolean): Observable<Installation5G[]> {
    const eligibilite = eligible ? 'éligible' : 'non éligible';
    return this.qosAmbassadorsService.get(`/tunnel5gs?eligibilite=${eligibilite}`);
  }

  exportInstallationsPDF(ids: string[]): Observable<Blob> {
    return this.qosAmbassadorsService.post('/tunnel5gs/export/pdf', { ids });
  }

  exportInstallationsExcel(ids: string[]): Observable<Blob> {
    return this.qosAmbassadorsService.post('/tunnel5gs/export/excel', { ids });
  }
}