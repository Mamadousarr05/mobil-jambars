import { Injectable } from '@angular/core';
import { ResApiService } from './rest-api.service';

import { TypeProcess } from '../_models/type-process';
import { HttpClient } from '@angular/common/http';
import {Observable} from "rxjs";
import {Site} from "../_models/site";
import {map} from "rxjs/operators";

@Injectable({
  providedIn: 'root',
})
export class TypeProcessService extends ResApiService<TypeProcess> {
  constructor(http: HttpClient) {
    super(http, 'oto/process/types/domaine/radio');
  }

}
