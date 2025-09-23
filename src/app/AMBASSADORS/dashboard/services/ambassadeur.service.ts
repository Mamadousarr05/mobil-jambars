import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QosAmbassadorsService } from './qos-ambassadors.service';
import { Ambassadeur, AmbassadeurCreateRequest } from '../models/ambassadeur.model';

@Injectable({
  providedIn: 'root'
})
export class AmbassadeurService {
  
  constructor(private qosAmbassadorsService: QosAmbassadorsService) {}

  getAmbassadors(): Observable<Ambassadeur[]> {
    return this.qosAmbassadorsService.get("/ambassadors");
  }

  addAmbassador(ambassador: AmbassadeurCreateRequest): Observable<Ambassadeur> {
    return this.qosAmbassadorsService.post("/ambassadors", ambassador);
  }

  patchAmbassador(id: string, partialUpdate: Partial<Ambassadeur>): Observable<Ambassadeur> {
    return this.qosAmbassadorsService.patch('/ambassadors', id, partialUpdate);
  }

  getAmbassadorById(id: string): Observable<Ambassadeur> {
    return this.qosAmbassadorsService.get(`/ambassadors/${id}`);
  }

  updateAmbassador(id: string, ambassador: Partial<Ambassadeur>): Observable<Ambassadeur> {
    return this.qosAmbassadorsService.put('/ambassadors', id, ambassador);
  }

  deleteAmbassador(id: string): Observable<void> {
    return this.qosAmbassadorsService.delete('/ambassadors', id);
  }

  importAmbassadors(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.qosAmbassadorsService.post("/ambassadors/import", formData);
  }

  exportAmbassadorsTemplate(): Observable<Blob> {
    return this.qosAmbassadorsService.get("/ambassadors/export/template");
  }

  getAmbassadorsByDepartment(department: string): Observable<Ambassadeur[]> {
    return this.qosAmbassadorsService.get(`/ambassadors?department=${department}`);
  }

  getAmbassadorsByStatus(status: string): Observable<Ambassadeur[]> {
    return this.qosAmbassadorsService.get(`/ambassadors?status=${status}`);
  }

  sendSMSToAmbassadors(ambassadorIds: string[], message: string): Observable<any> {
    return this.qosAmbassadorsService.post("/ambassadors/sms", {
      ambassador_ids: ambassadorIds,
      message: message
    });
  }
}