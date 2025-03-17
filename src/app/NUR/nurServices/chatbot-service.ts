import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {
  private apiUrl = '/xai/questions';
  private chatApiUrl = '/xai/chat';


  constructor(private http: HttpClient) {}

  /**
   * Récupérer les questions depuis l'API.
   * @returns Observable contenant les questions.
   */
  getQuestions(): Observable<{ questions: string[] }> {
    return this.http.get<{ questions: string[] }>(this.apiUrl);
  }

   /**
   * Envoyer une question à l'API.
   * @param question Question à envoyer
   * @returns Observable contenant la réponse de l'API
   */
   sendQuestion(send: any): Observable<any> {
    return this.http.post<any>(this.chatApiUrl, send);
  }
  getPredictions(date:any):Observable<{ questions: string[] }> {
    return this.http.get<{ questions: string[] }>('/predictions/nur/sites/size/10/date/'+date);
  }
}
