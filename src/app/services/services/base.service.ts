import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { environment } from "src/environments/environment.prod";


@Injectable()
export class BaseService {
  // Utilisation de variables d'environnement pour les URLs
  serverURL = environment.API_URL;

  headers = new HttpHeaders(
    {
    "content-type": "application/json",

    // Ajout des en-têtes de sécurité
    // "Strict-Transport-Security": "max-age=31536000; includeSubDomains", // Protège contre les attaques de type SSL stripping
    // "Content-Security-Policy": "default-src 'self'", // Empêche le chargement de ressources non sécurisées
    // "X-Content-Type-Options": "nosniff", // Empêche les attaques par type MIME
    // "X-Frame-Options": "DENY", // Empêche l'encadrement de la page par un autre site
    // "X-XSS-Protection": "1; mode=block" // Active la protection contre les attaques XSS
  });

  constructor(private http: HttpClient, private authService: AuthService) {}

  // Mise à jour des headers pour inclure le token d'authentification
  updateHeaders() {
    const token = this.authService.getToken();
    if (token) {
      this.headers = this.headers.set("Authorization", `Bearer ${token}`);
    }
  }

  // Mise à jour des headers pour inclure le nom d'utilisateur
  basicHeader() {
    const account = this.authService.getCurrentAccount();
    if (account && account.username) {
      this.headers = this.headers.set("username", account.username);
    }
  }

  // Méthode de validation des données
  validateData(data: any): boolean {
    if (!data || !data.principalId) {
      console.error("Erreur: principalId est manquant");
      return false;
    }
    // Ajoutez d'autres validations nécessaires pour d'autres champs
    return true;
  }

  // Exemple de méthode GET avec gestion des erreurs
  getJSTAPI(): Observable<any> {
    return this.http.get("https://jstmagal22.herokuapp.com/api/jsts").pipe(
      map((res: any) => res),
      catchError((err) => {
        console.error("Erreur dans la requête GET : ", err);
        return throwError("Erreur lors de la récupération des données.");
      })
    );
  }

  // Méthode POST avec validation des données
  post(url, auth, data): Observable<any> {
    url = this.serverURL + url;
    
    // console.log('URL de la requête :', url);
  
    if (this.authService.getCurrentAccount()) {
        this.basicHeader();
        // console.log('En-têtes de base configurés.');
    }
    
    if (auth) {
        this.updateHeaders();
        // console.log('En-têtes mis à jour.');
    }
  
    // Log the data before sending the request
    // console.log('Données envoyées :', data);
    
    // Vérifier si principalId est défini et n'est pas NaN
    if (!data.principalId) {
      // console.error('Erreur: principalId est null ou undefined');
    }
  
    return this.http.post(encodeURI(url), data, { headers: this.headers }).pipe(
        map((res: any) => {
            // Log the response
            // console.log('Réponse de la requête :', res);
            return res;
        }),
        catchError((err) => {
            // Log the errors
            console.error('Erreur dans la requête HTTP :', err);
            throw new Error(err);
        })
    );
}



  // Méthode GET avec en-têtes sécurisés
  get(url, auth): Observable<any> {
    url = this.serverURL + url;
    this.basicHeader();
    if (auth) {
      this.updateHeaders();
    }

    return this.http.get(encodeURI(url), { headers: this.headers }).pipe(
      map((res: any) => res),
      catchError((err) => {
        console.error("Erreur dans la requête GET : ", err);
        return throwError("Erreur lors de la récupération des données.");
      })
    );
  }

  // Méthode DELETE avec en-têtes sécurisés
  delete(url, auth): Observable<any> {
    url = this.serverURL + url;
    this.basicHeader();
    if (auth) {
      this.updateHeaders();
    }

    return this.http.delete(encodeURI(url), { headers: this.headers }).pipe(
      map((res: any) => res),
      catchError((err) => {
        console.error("Erreur dans la requête DELETE : ", err);
        return throwError("Erreur lors de la suppression des données.");
      })
    );
  }

  // Méthode PUT avec en-têtes sécurisés
  put(url, auth, data): Observable<any> {
    url = this.serverURL + url;
    this.basicHeader();
    if (auth) {
      this.updateHeaders();
    }
    return this.http.put(encodeURI(url), data, { headers: this.headers }).pipe(
      map((res: any) => res),
      catchError((err) => {
         throw new Error(err);
      })
    );
  }


  // Méthode PATCH avec en-têtes sécurisés
  patch(url, auth, data): Observable<any> {
    url = this.serverURL + url;
    this.basicHeader();
    if (auth) {
      this.updateHeaders();
    }
    return this.http.patch(encodeURI(url), data, { headers: this.headers }).pipe(
      map((res: any) => res),
      catchError((err) => {
         throw new Error(err);
      })
    );
  }


  // Fonction pour récupérer l'URL d'un fichier
  getFileRoute(url) {
    return `${this.serverURL}fileContainers/NUREXPORT/download/${url}`;
  }
}
