import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "src/environments/environment";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class FibreService {
  
 serverURL = environment.API_FIBRE+"api"
   //  serverURL = environment.apiUrl
  constructor(private httpClient: HttpClient) {}

  download(file:any) {
    window.open(encodeURI(this.serverURL + "files/") + file);
  }

  post(url:any, data:any): any {
    url = this.serverURL + url;
    return this.httpClient.post<any>(encodeURI(url), data);
  }

  get(url: any, options: any = {}): any {
    url = this.serverURL + url;
    return this.httpClient.get<any>(encodeURI(url), options);
  }

  put(url:any, id:any, data:any): any {
    url = this.serverURL + url + "/" + id + "/";
    return this.httpClient.put<any>(encodeURI(url), data);
  }

  patch(url:any, id:any, data:any): any {
    url = this.serverURL + url + "/" + id + "/";
    return this.httpClient.patch<any>(encodeURI(url), data);
  }
  delete(url:any, id:any): any {
    url = this.serverURL + url + "/" + id;
    return this.httpClient.delete<any>(encodeURI(url), id);
  }

  postFile(type:any, file:any) {
    return this.post(encodeURI("files/" + type), file);
  }
  pathFile() {
    const url = this.serverURL + "files/";
    return url;
  }
}

export const nurbFile = environment.API_NUR+"files/";
