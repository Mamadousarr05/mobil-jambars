import { Injectable } from '@angular/core';
import { HttpClient,HttpHeaders, HttpParams  } from '@angular/common/http';
// import 'rxjs/add/operator/map';
// import 'rxjs/add/operator/catch';
// import { Observable } from 'rxjs/Observable';
@Injectable({
  providedIn: 'root' // 🔥 S'assurer que c'est bien défini ici
})
export class qosUniverseService {
  // recette
  serverURL = "qosuniverse/"

 //prod
  // serverURL = "https://devs.jambars.orange-sonatel.com/qosuniverse/";

  //local
  // serverURL = "http://127.0.0.1:3007/";
  headers = new Headers({
    "content-type": "application/json"
  });
  constructor(private httpClient?: HttpClient) { }
  
  download(file: any) {
   
   

   

    const fileUrl = `${this.serverURL}download/${file.id}/${file.nom}`;

    this.httpClient?.get(fileUrl, { responseType: 'blob' }).subscribe(response => {
        console.log("Fichier récupéré avec succès :", file.filename);

        // Détecte le bon type MIME
        let fileType = this.getFileType(file.filename);

        // Crée un Blob et une URL
        const blob = new Blob([response], { type: fileType });
        const url = window.URL.createObjectURL(blob);

        // Crée un lien de téléchargement
        const a = document.createElement('a');
        a.href = url;
        a.download = file.nom; // Garde le nom original avec l'extension
        document.body.appendChild(a);
        a.click();

        // Nettoyage
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }, error => {
        console.error("Erreur lors du téléchargement :", error);
    });
}

// Fonction pour détecter le type MIME en fonction de l'extension
getFileType(filename: string): string {
    const extension = filename.split('.').pop()?.toLowerCase();
    const mimeTypes: { [key: string]: string } = {
        'pdf': 'application/pdf',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'doc': 'application/msword',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls': 'application/vnd.ms-excel',
        'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'txt': 'text/plain',
        'csv': 'text/csv'
    };
    return mimeTypes[extension!] || 'application/octet-stream'; // Par défaut, fichier binaire
}



  // Fonction pour détecter le type MIME en fonction de l'extension
 
   updateHeaders(){
    this.headers.delete('Authorization');
  }
  basicHeader() {
    this.headers.delete("username");
  }
  
  
  post(url:any, data:any,options?:any): any {
    url = this.serverURL+ url;
    return this.httpClient?.post<any>(encodeURI(url), data,options);
  }

  get(url:any, params?:any): any {
    url = this.serverURL+ url;
    console.log('url',url);
    
    return this.httpClient?.get<any>(encodeURI(url),params)
  }

  put(url:any,id:any, data:any): any {
    url = this.serverURL+ url + '/'+id;
    return this.httpClient?.put<any>(encodeURI(url), data)
  }

  patch(url:any,id:any, data:any): any {
    url = this.serverURL+ url + '/'+id;
    return this.httpClient?.patch<any>(encodeURI(url), data)
  }
  delete(url:any,id:any): any {
    url = this.serverURL+ url + '/'+id;
    return this.httpClient?.delete<any>(encodeURI(url), id)
  }
  
  postFile(type:any,file:any){
    return this.post('files/'+type,file);
  }

 

}
