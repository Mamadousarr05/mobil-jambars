import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: "root",
})
export class QosAmbassadorsService {
  
  serverURL = environment.API_QOS_AMBASSADORS;
  
  constructor(private httpClient: HttpClient) {}

  download(file: any) {
    window.open(encodeURI(this.serverURL + "/files/") + file);
  }

  post(url: any, data: any): any {
    url = this.serverURL + url;
    return this.httpClient.post<any>(encodeURI(url), data);
  }

  get(url: any): any {
    url = this.serverURL + url;
    return this.httpClient.get<any>(encodeURI(url));
  }

  put(url: any, id: any, data: any): any {
    url = this.serverURL + url + "/" + id + "/";
    return this.httpClient.put<any>(encodeURI(url), data);
  }

  patch(url: any, id: any, data: any): any {
    url = this.serverURL + url + "/" + id + "/";
    return this.httpClient.patch<any>(encodeURI(url), data);
  }

  delete(url: any, id: any): any {
    url = this.serverURL + url + "/" + id;
    return this.httpClient.delete<any>(encodeURI(url));
  }

  postFile(type: any, file: any) {
    return this.post("files/" + type, file);
  }

  pathFile() {
    const url = this.serverURL + "/files/";
    return url;
  }
}

export const qosAmbassadorsFile = environment.API_QOS_AMBASSADORS + "/files/";