import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TokenService } from 'src/app/services/_token/token.service';

@Injectable({
  providedIn: 'root',
})
export class chatService {
  private apiUrlquestion = '/xai/questions';
  private chatApiUrl = '/xai';
  private apiChatAudioTranscription = '/xai/speech-to-text';
  constructor(private http: HttpClient, private tokenService: TokenService,) {}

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
    return this.http.post<any>(`${this.chatApiUrl}/chat/streaming`, send);
  }
 /**
 * Envoie une question en streaming et retourne un reader pour traitement ligne par ligne
 */

sendQuestionStreamed(payload: any): Promise<ReadableStreamDefaultReader<Uint8Array>> {
  return fetch(this.chatApiUrl + '/chat/streaming', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'text/plain',
      'Authorization': `Bearer ${this.tokenService.token}`
    },
    body: JSON.stringify(payload)
  }).then(response => {
    console.log('response',response);
    
    if (!response.body) {
      throw new Error('Pas de stream reçu');
    }
    return response.body.getReader(); // ✅ vrai stream
  });
}


}
