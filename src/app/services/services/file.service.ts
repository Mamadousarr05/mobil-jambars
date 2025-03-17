import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import {Observable} from "rxjs";
import {catchError, map} from "rxjs/operators";
import { ResApiService } from '../rest-api.service';

@Injectable({
  providedIn: 'root',
})
export class FileService extends ResApiService<File> {
  constructor(http: HttpClient) {
    super(http, 'files');
  }
  addFile(data: any,id:number | undefined, params?: Record<string, string | number>) {
    return this.http.post<any>(`${this.url}/upload/parentClass/com.sonatel.pingapi.model.projet.entity.Aps/parentId/${id}`, data, { params }).pipe(
      map((data) => {
        //  this.updating = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
}
