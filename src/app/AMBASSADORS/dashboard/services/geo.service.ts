import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QosAmbassadorsService } from './qos-ambassadors.service';
import { Cell5G } from '../models/installation5g.model';

export interface Commune {
  id: string;
  name: string;
  department: string;
  region: string;
  latitude: number;
  longitude: number;
  population?: number;
}

export interface SmsRequest {
  ambassadorIds: string[];
  message: string;
  scheduled?: boolean;
  scheduledDate?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class GeoService {
  
  constructor(private qosAmbassadorsService: QosAmbassadorsService) {}

  // Cellules 5G pour la carte
  getCells5G(): Observable<Cell5G[]> {
    return this.qosAmbassadorsService.get('/cells/5G');
  }

  // Données géographiques
  getCommunes(): Observable<Commune[]> {
    return this.qosAmbassadorsService.get('/api/communes');
  }

  getCommunesByRegion(region: string): Observable<Commune[]> {
    return this.qosAmbassadorsService.get(`/api/communes?region=${region}`);
  }

  getCommunesByDepartment(department: string): Observable<Commune[]> {
    return this.qosAmbassadorsService.get(`/api/communes?department=${department}`);
  }

  // Photos d'installations
  getInstallationPhotos(installationId: string): Observable<string[]> {
    return this.qosAmbassadorsService.get(`/installations/${installationId}/photos`);
  }

  uploadInstallationPhoto(installationId: string, photo: File): Observable<any> {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.qosAmbassadorsService.post(`/installations/${installationId}/photos`, formData);
  }

  // Historique données ambassadeur
  getAmbassadorDataHistory(ambassadorId: string, startDate?: string, endDate?: string): Observable<any[]> {
    let url = `/ambassadors/${ambassadorId}/data-history`;
    if (startDate && endDate) {
      url += `?start_date=${startDate}&end_date=${endDate}`;
    }
    return this.qosAmbassadorsService.get(url);
  }

  // SMS groupé
  sendBulkSMS(smsRequest: SmsRequest): Observable<any> {
    return this.qosAmbassadorsService.post('/sms/bulk', smsRequest);
  }

  getSmsHistory(ambassadorId?: string): Observable<any[]> {
    const endpoint = ambassadorId ? `/sms/history/${ambassadorId}` : '/sms/history';
    return this.qosAmbassadorsService.get(endpoint);
  }

  // Export/Import
  exportInstallationsPDF(installationIds: string[]): Observable<Blob> {
    return this.qosAmbassadorsService.post('/exports/installations/pdf', { ids: installationIds });
  }

  exportInstallationsExcel(installationIds: string[]): Observable<Blob> {
    return this.qosAmbassadorsService.post('/exports/installations/excel', { ids: installationIds });
  }

  exportAmbassadorsTemplate(): Observable<Blob> {
    return this.qosAmbassadorsService.get('/exports/ambassadors/template');
  }

  // Statistiques avancées
  getInstallationStats(period: 'day' | 'week' | 'month' | 'year', date?: string): Observable<any> {
    let url = `/stats/installations?period=${period}`;
    if (date) url += `&date=${date}`;
    return this.qosAmbassadorsService.get(url);
  }

  getTechnicianPerformance(ambassadorId?: string): Observable<any[]> {
    const endpoint = ambassadorId ? `/stats/technicians/${ambassadorId}` : '/stats/technicians';
    return this.qosAmbassadorsService.get(endpoint);
  }

  getRegionalStats(): Observable<any[]> {
    return this.qosAmbassadorsService.get('/stats/regional');
  }

  // Notifications
  getNotifications(ambassadorId?: string): Observable<any[]> {
    const endpoint = ambassadorId ? `/notifications?ambassador_id=${ambassadorId}` : '/notifications';
    return this.qosAmbassadorsService.get(endpoint);
  }

  markNotificationAsRead(notificationId: string): Observable<any> {
    return this.qosAmbassadorsService.post(`/notifications/${notificationId}/read`, {});
  }
}