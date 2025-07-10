import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';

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

export class ResApiService<T> {
  public fetching = false;
  public updating = false;
  public baseUrl: string = '/ping';
  public url = '';
  public baseAuth='/auth'
  public auth=''


  constructor(protected http: HttpClient, private endpoint: string) {
    this.url = `${this.baseUrl}/${this.endpoint}`
    this.auth= `${this.baseAuth}/${this.endpoint}`;

  }

  getAll(params?: Record<string, string | number>) {
    this.fetching = true;

    return this.http.get<ApiResponse<T[]>>(`${this.url}`, { params }).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }

  getOne(id: string | null, params?: Record<string, string | number>) {
    this.fetching = true;

    return this.http.get<ApiResponse<T>>(`${this.url}/${id}`, { params }).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
  getAllByTypeId(
    type: string,
    id: string,
    params?: Record<string, string | number>
  ) {
    this.fetching = true;

    return this.http
      .get<ApiResponse<T>>(`${this.url}/${type}/${id}`, { params })
      .pipe(
        map((data) => {
          this.fetching = false;
          return data;
        }),
        catchError(this.handleError)
      );
  }
  create<R>(data: any, params?: Record<string, string | number>) {
    if (this.updating) return of();

    this.updating = true;

    return this.http.post<ApiResponse<R>>(`${this.url}`, data, { params }).pipe(
      map((data) => {
        this.updating = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
   createlogin<R>(data: any, params?: Record<string, string | number>) {
    if (this.updating) return of();

    this.updating = true;

    return this.http.post<ApiResponse<R>>(`${this.auth}`, data, { params }).pipe(
      map((data) => {
        this.updating = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }

  update(
    id: number,
    data: Partial<T>,
    params?: Record<string, string | number>
  ) {
    this.updating = true;

    return this.http
      .put<ApiResponse<T>>(`${this.url}/${id}`, data, { params })
      .pipe(
        map((data) => {
          this.updating = false;
          return data;
        }),
        catchError(this.handleError)
      );
  }

  delete(id: number, params?: Record<string, string | number>) {
    if (this.updating) return of();

    this.updating = true;

    return this.http
      .delete<ApiResponse<T>>(`${this.url}/${id}`, { params })
      .pipe(
        map((data) => {
          this.updating = false;
          return data;
        }),
        catchError(this.handleError)
      );
  }

  protected handleError = (error: any) => {
    this.fetching = false;
    this.updating = false;
    return of({ error: true, message: error.error.message });
  };
  download(idFile: number) {
    this.fetching = true;
    // window.open(`${this.url}/idFile` );
    return this.http.get<ApiResponse<T>>(`${this.url}/${idFile}`).pipe(
      map((data) => {
        console.log('data:', data);

        this.fetching = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
}
