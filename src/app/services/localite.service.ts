import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ResApiService } from './rest-api.service';

import { Localite } from '../_models/localite';

@Injectable({
  providedIn: 'root'
})
export class LocaliteService extends ResApiService<Localite> {

  constructor(http: HttpClient) {
    super(http, '/localites');
  }
}
