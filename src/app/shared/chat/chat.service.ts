import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class chatService {
  private apiUrlquestion = '/xai/questions';
  private chatApiUrl = '/xai';
  private apiChatAudioTranscription = '/xai/speech-to-text';
  constructor(private http: HttpClient) {}

  transcribeAudio(file: Blob): Observable<any> {
    const formData = new FormData();
    formData.append('file', file, 'recorded_audio.ogg');
    return this.http.post(this.apiChatAudioTranscription, formData);
  }

  /**
   * Récupérer les questions depuis l'API.
   * @returns Observable contenant les questions.
   */
  getQuestions(): Observable<{ questions: string[] }> {
    return this.http.get<{ questions: string[] }>(this.apiUrlquestion);
  }

  /**
   * Envoyer une question à l'API.
   * @param question Question à envoyer
   * @returns Observable contenant la réponse de l'API
   */
  sendQuestion(send: any): Observable<any> {
    return this.http.post<any>(`${this.chatApiUrl}/chat`, send);
  }
 
}
