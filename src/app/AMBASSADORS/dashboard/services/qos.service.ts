import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

interface ApiPagination {
  currentPage: number;
  from: number;
  lastPage: number;
  perPage: number;
  to: number;
  total: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status?: string;
  pagination?: ApiPagination;
}

@Injectable({
  providedIn: 'root'
})
export class QosService {
  private baseUrl: string = environment.API_QOS_AMBASSADORS;
  
  constructor(private http: HttpClient) {}

  get<T>(endpoint: string, params?: Record<string, string | number>): Observable<T> {
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}/${endpoint}`, { params }).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  post<T>(endpoint: string, data: any, params?: Record<string, string | number>): Observable<T> {
    return this.http.post<ApiResponse<T>>(`${this.baseUrl}/${endpoint}`, data, { params }).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  put<T>(endpoint: string, id: string, data: any, params?: Record<string, string | number>): Observable<T> {
    return this.http.put<ApiResponse<T>>(`${this.baseUrl}/${endpoint}/${id}`, data, { params }).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  patch<T>(endpoint: string, id: string, data: any, params?: Record<string, string | number>): Observable<T> {
    return this.http.patch<ApiResponse<T>>(`${this.baseUrl}/${endpoint}/${id}`, data, { params }).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  delete<T>(endpoint: string, id: string, params?: Record<string, string | number>): Observable<void> {
    return this.http.delete<ApiResponse<T>>(`${this.baseUrl}/${endpoint}/${id}`, { params }).pipe(
      map(() => void 0),
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}