import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { map, Observable,catchError } from "rxjs";
import { qosUniverseService } from "./qos-universe.service";
import { ApiResponse, ResApiService } from "src/app/services/rest-api.service";


@Injectable({
  providedIn: "root",
})
export class PlainteService extends qosUniverseService<any> {
  constructor(http: HttpClient) {
    super(http, 'plaintes');
  }
  getPlainteByUser(email: string){
  return this.http.get<ApiResponse<any[]>>(`${this.url}/user/${email}`).pipe(
        map((data) => {
          this.fetching = false;
          return data;
        }),
        catchError(this.handleError)
      );
  }
  getAllPlainteByUser(email: string,page:number,size:number){
    return this.http.get<ApiResponse<any[]>>(`${this.url}/user/${email}/page/${page}/size/${size}`).pipe(
          map((data) => {
            this.fetching = false;
            return data;
          }),
          catchError(this.handleError)
        );
    }
    getPlainteStatByUser(email: string){
      return this.http.get<ApiResponse<any[]>>(`${this.url}/count/user/${email}`).pipe(
            map((data) => {
              this.fetching = false;
              return data;
            }),
            catchError(this.handleError)
          );
      }
        getPlainteById(id: string){
      return this.http.get<ApiResponse<any[]>>(`${this.url}/id/${id}`).pipe(
            map((data) => {
              this.fetching = false;
              return data;
            }),
            catchError(this.handleError)
          );
      }
}
