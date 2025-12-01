import { Component, OnInit, EventEmitter, ViewChild, ElementRef, ChangeDetectorRef,Output, Input } from '@angular/core';
import { QuestionService } from 'src/app/NUR/nurServices/chatbot-service';
import { chatService } from './../chat.service';

import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { Geolocation } from '@capacitor/geolocation';

import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AlertController, Platform } from '@ionic/angular';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexPlotOptions,
  ApexYAxis,
  ApexXAxis,
  ApexFill,
  ApexStroke,
  ApexGrid,
  ApexTooltip,
  ApexLegend,
  ApexNonAxisChartSeries
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries | ApexNonAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions?: ApexPlotOptions;
  yaxis?: ApexYAxis;
  xaxis?: ApexXAxis;
  fill?: ApexFill;
  stroke?: ApexStroke;
  grid?: ApexGrid;
  colors: string[];
  tooltip: ApexTooltip;
  legend: ApexLegend;
  labels?: string[];
};

interface ChatMessage {
  sender?: 'user' | 'bot';
  type?: 'ping' | 'chunk' | 'done';
  question?: string;
  response?: string;
  audioBlob?: Blob;
  isAudio?: boolean;
  audioUrl?: string;
  requires_dashboard?: boolean;
  dashboardData?: any;
  chartOptions?: Partial<ChartOptions>;
  selectedChartType?: 'bar' | 'line' | 'donut';
}


@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
})
export class ChatComponent implements OnInit {
  @ViewChild('scrollAnchor') scrollAnchor!: ElementRef;
  @Output() chatClosed = new EventEmitter<void>();

  @Input() application: string = '';
    @Input() suivi_application?: string = '';

 historique: { role: string; content: string }[] = [];
   messagesIA: { text: string, sender: 'user' | 'bot' }[] = [];
     chatbotOptions: string[] = [];
     userInput: string = '';
     isTyping: boolean = false;
     isVisible: boolean = true;
     showScrollToBottom: boolean = false;
   @ViewChild('chatBody') chatBody!: ElementRef;
     displayInterval: any;
  chatHistory: ChatMessage[] = [];

   hasRecordedAudio: boolean = false;
recordedBlob: Blob | null = null;

   currentUser: any;
   showChatbot = false;
   userId='66d0727263a1f97fb17a1035'
   userMessage = '';
   
   messages = [
     { sender: 'bot', text: 'Bonjour 👋 ! Comment puis-je vous aider.' }
   ];

   // Les Suggestions prédéfinies pour Fibre (ftth)
   fibreSuggestions = [
     { icon: '📊', text: 'infrastructure globale', question: 'infrastructure global' },
     { icon: '🛠️', text: 'État du Déploiement', question: 'Etat de deploiement du reseau' },
     { icon: '💼', text: 'capacite reseau', question: 'Donne la capacité total du reseau ' },
     { icon: '📏', text: 'Câbles déployés', question: 'donne la Longueur total de Câbles et le cout total de Câbles ' },
     { icon: '🛰️', text: 'Zone DRV', question: 'Le nombre d\'eql pour chaque zone DRV' }
   ];

 
   constructor(private questionService:QuestionService, private alertController: AlertController, private platform: Platform, private cdr: ChangeDetectorRef,private authService:AuthenticationService,private  chatService:chatService,private sanitizer: DomSanitizer) {}
 
   ngOnInit() {
     this.getCurrentUser();
    
   }
   ngOnDestroy() {
    this.chatHistory.forEach(chat => {
      if (chat.audioUrl) {
        URL.revokeObjectURL(chat.audioUrl);
      }
    });
  }
  
  
 
   getCurrentUser() {
     this.currentUser = this.authService.getUser();
    //  console.log('user', this.currentUser);
   }
 
  
 
 
  toggleChat() {
  if (this.showChatbot) {
    setTimeout(() => {
      this.showChatbot = false;
      this.chatClosed.emit(); // 🔥 Émet aussi ici
    }, 200);
  } else {
    this.showChatbot = true;
  }
}

 
pingTimeout: any;
activePingMessage: string | null = null;
private localisationTriggered = false;



handleStream(event: any) {
  if (event.type === 'ping') {
    this.activePingMessage = event.answer;
    this.cdr.detectChanges();
    this.scrollToBottom();
  }

  else if (event.type === 'chunk') {
    // Détection localisation
    const cleanText = event.answer.toLowerCase();
    if (!this.localisationTriggered &&
        (cleanText.includes('veuillez activer votre localisation') ||
         (cleanText.includes('latitude') && cleanText.includes('longitude')))) {
      this.localisationTriggered = true;
      setTimeout(() => this.getPositionUser(), 300);
    }

    // Ajoute le texte au dernier message bot ou crée-le
    let lastBotMsg = this.chatHistory[this.chatHistory.length - 1];
    if (!lastBotMsg || lastBotMsg.sender !== 'bot') {
      lastBotMsg = { sender: 'bot', response: '' };
      this.chatHistory.push(lastBotMsg);
    }
    lastBotMsg.response += event.answer;

    // Retire ping affiché
    this.activePingMessage = null;
    this.cdr.detectChanges();
    this.scrollToBottom();
  }

  else if (event.type === 'done') {
    this.activePingMessage = null;
//this.historique.push(role:'us')
    // Récupère le dernier message bot
    const lastBotMsg = this.chatHistory[this.chatHistory.length - 1];
   if (lastBotMsg?.sender === 'bot' && lastBotMsg.response) {
    if (!this.localisationTriggered &&
        (lastBotMsg.response.includes('Veuillez activer votre localisation ?') ||
         (lastBotMsg.response.includes('latitude') && lastBotMsg.response.includes('longitude')))) {
      this.localisationTriggered = true;
      setTimeout(() => this.getPositionUser(), 300);
    }
    
    // 🔹 Détection et traitement du dashboard
    if (event.requires_dashboard === true && event.data) {
      lastBotMsg.requires_dashboard = true;
      lastBotMsg.dashboardData = event.data;
      lastBotMsg.selectedChartType = 'bar'; // Par défaut
      lastBotMsg.chartOptions = this.createChartOptions(event.data, 'bar');
    }
    
  this.animateResponseDisplay(lastBotMsg.response);
   this.historique.push({
      role: 'assistant',
      content: lastBotMsg.response
    });
  }
}

    this.cdr.detectChanges();
    this.scrollToBottom();
  }




sendQuestion(question: string, isFromAudio: boolean = false): void {
  if (!question.trim()) return;

  this.isTyping = true;
  this.localisationTriggered = false;

  if (!isFromAudio) {
    this.chatHistory.push({ sender: 'user', question });
    this.historique.push({ role: 'user', content: question });
  }

  const chatRequest = {
    question,
    historique: this.historique,
    suivi_application: this.suivi_application || '',
    user: this.currentUser.email,
    application: this.application?.trim() || ''
  };
console.log('chatraquest',chatRequest);

  this.chatService.sendQuestionStreamed(chatRequest)
    .then(reader => {
      let fullResponse = '';

      // 👇 Utilise le parseur robuste
      this.parseStream(reader, (msg) => {
        // Normalise si le backend met "status": "done" au lieu de "type": "done"
        const type = msg.type || msg.status;

        if (type === 'ping') {
          this.activePingMessage = msg.answer || msg.message || '';
          this.cdr.detectChanges();
          this.scrollToBottom();
          return;
        }

        if (type === 'chunk') {
          const text = msg.answer ?? '';
          // Détection localisation (inchangé)
          const cleanText = (text + '').toLowerCase();
          if (!this.localisationTriggered &&
              (cleanText.includes('veuillez activer votre localisation') ||
               (cleanText.includes('latitude') && cleanText.includes('longitude')))) {
            this.localisationTriggered = true;
            setTimeout(() => this.getPositionUser(), 300);
          }

          // Affichage live
          let lastBotMsg = this.chatHistory[this.chatHistory.length - 1];
          if (!lastBotMsg || lastBotMsg.sender !== 'bot') {
            lastBotMsg = { sender: 'bot', response: '' };
            this.chatHistory.push(lastBotMsg);
          }
          lastBotMsg.response += text;

          fullResponse += text;

          this.activePingMessage = null;
          this.cdr.detectChanges();
          this.scrollToBottom();
          return;
        }

        if (type === 'done') {
          // Si le backend met la réponse finale dans msg.answer, privilégie-la
          if (typeof msg.answer === 'string' && msg.answer.trim()) {
            fullResponse = msg.answer;
          }
console.log('msg',msg);

          // Remplacer le streaming par la version finale
          const lastBotMsg = this.chatHistory[this.chatHistory.length - 1];
          if (lastBotMsg && lastBotMsg.sender === 'bot') {
            lastBotMsg.response = '';
            this.animateResponseDisplay(fullResponse);
          } else {
            this.chatHistory.push({ sender: 'bot', response: '' });
            this.animateResponseDisplay(fullResponse);
          }

          // 🔹 Détection et traitement du dashboard
          if (msg.requires_dashboard === true && msg.data) {
            const lastMsg = this.chatHistory[this.chatHistory.length - 1];
            if (lastMsg && lastMsg.sender === 'bot') {
              lastMsg.requires_dashboard = true;
              lastMsg.dashboardData = msg.data;
              lastMsg.selectedChartType = 'bar'; // Par défaut
              lastMsg.chartOptions = this.createChartOptions(msg.data, 'bar');
            }
          }

          // Sauvegarde historique
          this.historique=msg.historique;

          // (optionnel) relance géoloc si besoin détecté seulement à la fin
          if (!this.localisationTriggered &&
              (fullResponse.includes('Veuillez activer votre localisation') ||
               (fullResponse.includes('latitude') && fullResponse.includes('longitude')))) {
            this.localisationTriggered = true;
            setTimeout(() => this.getPositionUser(), 300);
          }

          this.activePingMessage = null;
          this.cdr.detectChanges();
          this.scrollToBottom();
          return;
        }

        // Si le backend envoie d'autres messages (logs, meta), on ignore
      });
    })
    .catch(err => {
      console.error('Erreur streaming', err);
      this.isTyping = false;
    });
}



  
 
   // 🔥 Fonction pour scroller automatiquement vers le bas
   private scrollToBottom(): void {
     setTimeout(() => {
       if (this.scrollAnchor) {
        // console.log('');
        
         this.scrollAnchor.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'end' });
       }
     }, 100);
   }
 
   sendMessage(): void {
     if (this.userInput.trim()) {
       this.sendQuestion(this.userInput.trim());
       this.userInput = '';
       this.scrollToBottom(); // Scroll aussi après envoi du message
     }
   }
 
  
 
   closeChatbot(): void {
     this.isVisible = false;
     this.chatClosed.emit();
   }
 
   handleOptionClick(option: string): void {
     this.sendQuestion(option);
   }

   useSuggestion(question: string): void {
     this.sendQuestion(question);
   }


private handleStreamingChunks(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  question: string,
  fullMessageObj: { response: string }
) {
  const decoder = new TextDecoder();
  let fullResponse = '';

  const readChunk = () => {
    reader.read().then(({ done, value }) => {
      if (done) {
        this.isTyping = false;

        // ✅ Remplace le chunk affiché par la réponse finale
        const lastBotMsg = this.chatHistory[this.chatHistory.length - 1];
        if (lastBotMsg && lastBotMsg.sender === 'bot') {
          lastBotMsg.response = ''; // reset
          this.animateResponseDisplay(fullResponse); // réaffiche proprement
        }

        // ✅ Sauvegarde dans l’historique
        this.historique.push({ role: 'user', content: question });
        this.historique.push({ role: 'assistant', content: fullResponse });

        return;
      }

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(l => l.trim());

      for (const line of lines) {
        if (!line.trim().startsWith('{') || !line.trim().endsWith('}')) {
          console.warn('⏭ Ignoré car pas JSON:', line);
          continue;
        }

       try {
  // 🔥 Vérifie que la ligne ressemble bien à du JSON avant de parser
  if (line.trim().startsWith('{') && line.trim().endsWith('}')) {
    const parsed = JSON.parse(line);
    this.handleStream(parsed);

    if (parsed.type === 'chunk') {
      fullResponse += parsed.answer;
    }

    // ✅ Lors du "done", on remplace le texte accumulé
    if (parsed.type === 'done') {
      const lastBotMsg = this.chatHistory[this.chatHistory.length - 1];
      if (lastBotMsg && lastBotMsg.sender === 'bot') {
        lastBotMsg.response = '';
        this.animateResponseDisplay(fullResponse);
      }
      
      this.historique.push({ role: 'assistant', content: fullResponse });
    }
  } else {
    console.warn('⏭ Ignoré car pas JSON complet:', line);
  }
} catch (err) {
  console.error('Erreur parsing chunk sécurisé', err, line);
}

      }

      readChunk();
    });
  };

  readChunk();
}



pingMessages: string[] = [];



  async getCoordinates(): Promise<{ lat: number; lon: number } | null> {
    // console.log('cheeck');
    
  try {
    if (this.platform.is('capacitor')) {
      const perm = await this.checkPermissions();
      if (perm) {
        const pos = await Geolocation.getCurrentPosition();
        return {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        };
      }
    } else if (navigator.geolocation) {
      return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lon: position.coords.longitude
            });
          },
          (error) => {
            console.error('Erreur géolocalisation :', error);
            resolve(null);
          }
        );
      });
    }
  } catch (e) {
    console.error('Erreur position :', e);
  }
  return null;
}
animateResponseDisplay(response: string ): void {
  let index = 0;
  let displayText = '';
  this.isTyping = true;
  const interval = 20;

  if (this.displayInterval) {
    clearInterval(this.displayInterval);
  }

  this.displayInterval = setInterval(() => {
    displayText += response.charAt(index);

    for (let i = this.chatHistory.length - 1; i >= 0; i--) {
      if (this.chatHistory[i].response !== undefined && this.chatHistory[i].response !== null) {
        this.chatHistory[i].response = displayText;
        break;
      }
    }

    this.cdr.detectChanges();
    index++;

    if (index === response.length) {
      clearInterval(this.displayInterval);
      this.isTyping = false;
      this.scrollToBottom();
    }
  }, interval);
}

 
async getPositionUser(): Promise<void> {
  const coords = await this.getCoordinates();
  if (coords) {
    const geoMessage = `Voici mes coordonnées : latitude=${coords.lat}, longitude=${coords.lon}`;
    const messageObj = { question: geoMessage, response: '' };
    //  this.chatHistory.push(messageObj);

    const chatRequest = {
      question: geoMessage,
      historique: this.historique,
      user: this.currentUser.email,
      application: 'ftth',
    
    };
// console.log('log',chatRequest);

 this.chatService.sendQuestionStreamed(chatRequest).then(reader => {
    this.handleStreamingChunks(reader, geoMessage, messageObj);
  }).catch(err => {
    console.error("Erreur lors de l'envoi streamé", err);
    this.isTyping = false;
  });    // this.handleStreamingChunks(reader, geoMessage, messageObj);
  }
}




  async checkPermissions(): Promise<boolean> {
    const permStatus = await Geolocation.checkPermissions();
    if (permStatus.location === 'granted') {
      return true;
    }

    const reqStatus = await Geolocation.requestPermissions();
    return reqStatus.location === 'granted';
  }
   // cleanResponse(response: string): string {
   //   return response.replace(/*/g, '');
   // }
   onScroll(): void {
     if (this.chatBody) {
       const threshold = 50;
       const position =
         this.chatBody.nativeElement.scrollHeight -
         this.chatBody.nativeElement.scrollTop -
         this.chatBody.nativeElement.clientHeight;
       this.showScrollToBottom = position > threshold;
     }
   }
   mediaRecorder: any;
   audioChunks: any[] = [];
   isRecording = false;
   startRecording() {
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      this.isRecording = true;
      this.audioChunks = [];
  
      this.mediaRecorder = new MediaRecorder(stream);
      this.mediaRecorder.start();
  
      this.mediaRecorder.addEventListener('dataavailable', (event: any) => {
        this.audioChunks.push(event.data);
      });
  
      this.mediaRecorder.addEventListener('stop', () => {
        this.recordedBlob = new Blob(this.audioChunks, { type: 'audio/ogg' });
      });
  
      // Pas besoin de stop ici, l’utilisateur clique sur "envoyer"
    });
  }
  
  cancelRecording() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    this.audioChunks = [];
    this.recordedBlob = null;
    this.isRecording = false;
  }
  
  sendRecordedAudio() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
  
    setTimeout(() => {
      if (this.recordedBlob) {
        this.uploadAudio(this.recordedBlob);
      }
      this.isRecording = false;
    }, 200); // petit délai pour s'assurer que le blob est prêt
  }
  

  showChat = false;
  
isWaitingForSend = false; // après avoir enregistré

uploadAudio(blob: Blob) {
  const audioUrl = URL.createObjectURL(blob);

  this.chatService.transcribeAudio(blob).subscribe({
    next: (data) => {
      const transcription = data?.transcription;

      if (transcription) {
        // 🟠 On ajoute juste l'audio sans transcription visible
        this.chatHistory.push({
          isAudio: true,
          audioBlob: blob,
          audioUrl: audioUrl,
          response: '' // on attend la réponse plus bas
        });
        this.historique.push({ role: 'user', content: transcription });
       // ✅ on envoie la transcription (mais elle n'apparaîtra pas dans le fil)
        this.sendQuestion(transcription, true); // true pour indiquer que c'est un vocal
      }
    },
    error: (err) => {
      console.error('Erreur transcription audio:', err);
    }
  });
}



createAudioUrl(blob: Blob): SafeUrl {
  const url = URL.createObjectURL(blob);
  return this.sanitizer.bypassSecurityTrustUrl(url);
}

// ---- Utils streaming JSON robustes ----
private tryParseJSON(s: string): any | null {
  try { return JSON.parse(s); } catch { return null; }
}

/** Extrait le prochain objet JSON complet dans s, en gérant chaînes/échappements. */
private extractNextJSONObject(s: string): { obj: any; end: number } | null {
  // Certains backends SSE préfixent "data: ". On tolère ça.
  // On cherche le premier '{'
  let start = s.indexOf('{');
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < s.length; i++) {
    const ch = s[i];

    if (inString) {
      if (escape) { escape = false; continue; }
      if (ch === '\\') { escape = true; continue; }
      if (ch === '"') { inString = false; continue; }
      continue;
    } else {
      if (ch === '"') { inString = true; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          const candidate = s.slice(start, i + 1);
          const obj = this.tryParseJSON(candidate);
          if (obj !== null) {
            return { obj, end: i + 1 };
          }
          // sinon on continue; il y avait une '}' dans une chaîne mal comptée
        }
      }
    }
  }
  return null; // pas encore complet
}

/** Lis le reader, accumulateur de réponse, et callbacks pour events. */
private parseStream(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  onMessage: (msg: any) => void,
  onDone?: () => void
) {
  const decoder = new TextDecoder();
  let buffer = '';

  const pump = async () => {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Certains flux SSE envoient "data: {...}\n\n"
        // On retire "data:" et espaces en début de ligne pour aider.
        buffer = buffer.replace(/\n?data:\s*/g, '\n');

        // Tente d'extraire autant d'objets que possible
        while (true) {
          const found = this.extractNextJSONObject(buffer);
          if (!found) break;
          onMessage(found.obj);
          buffer = buffer.slice(found.end);
        }
      }

      // flush final si le buffer contient un JSON complet résiduel
      const maybe = this.tryParseJSON(buffer.trim());
      if (maybe) onMessage(maybe);
      onDone?.();
    } catch (e) {
      console.error('Erreur stream:', e);
    } finally {
      this.isTyping = false;
    }
  };
  pump();
}

  /** Change le type de graphique pour un message */
  changeChartType(messageIndex: number, chartType: 'bar' | 'line' | 'donut') {
    const message = this.chatHistory[messageIndex];
    if (message && message.requires_dashboard && message.dashboardData) {
      message.selectedChartType = chartType;
      message.chartOptions = this.createChartOptions(message.dashboardData, chartType);
      this.cdr.detectChanges();
    }
  }

  /** Crée les options de graphique à partir des données du dashboard */
  private createChartOptions(data: any, chartType: 'bar' | 'line' | 'donut' = 'bar'): Partial<ChartOptions> {
    // Si data est directement un tableau d'objets (ex: [{drv: "DRV2", total_eql: 190634}])
    if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
      // Détecte automatiquement les clés (drv, zone, label, etc. pour categories et total_eql, value, count, etc. pour values)
      const firstItem = data[0];
      const keys = Object.keys(firstItem);
      
      // Trouve la clé pour les catégories (labels)
      const categoryKey = keys.find(k => 
        ['drv', 'zone', 'label', 'name', 'category', 'x'].some(prefix => 
          k.toLowerCase().includes(prefix)
        )
      ) || keys[0];
      
      // Trouve la clé pour les valeurs (data)
      const valueKey = keys.find(k => 
        ['total_eql', 'value', 'count', 'total', 'y', 'data'].some(prefix => 
          k.toLowerCase().includes(prefix)
        )
      ) || keys[1] || keys[keys.length - 1];
      
      const categories = data.map((item: any) => item[categoryKey] || '');
      const values = data.map((item: any) => {
        const val = item[valueKey];
        return typeof val === 'number' ? val : parseFloat(val) || 0;
      });
      
      const series: ApexAxisChartSeries = [{
        name: valueKey || 'Valeur',
        data: values
      }];
      const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];
      const yaxisTitle = valueKey || 'Valeur';
      
      // Si donut, créer un format spécial
      if (chartType === 'donut') {
        return this.createDonutChartOptions(categories, values, colors);
      }
      
      return this.buildChartConfig(chartType, categories, series, colors, yaxisTitle);
    }
    
    // Format objet avec structure explicite
    const requestedChartType = data.chart_type || chartType;
    
    // Extrait les données
    const categories = data.categories || data.labels || [];
    const seriesData = data.series || data.data || [];
    
    // Convertit les données en format ApexCharts
    let series: ApexAxisChartSeries = [];
    
    if (Array.isArray(seriesData) && seriesData.length > 0) {
      if (typeof seriesData[0] === 'number') {
        // Format simple : [1, 2, 3]
        series = [{
          name: data.series_name || 'Données',
          data: seriesData
        }];
      } else if (Array.isArray(seriesData[0])) {
        // Format multiple séries : [[1,2], [3,4]]
        series = seriesData.map((s: any, index: number) => ({
          name: data.series_names?.[index] || `Série ${index + 1}`,
          data: s
        }));
      } else if (typeof seriesData[0] === 'object' && !Array.isArray(seriesData[0])) {
        // Format objet : [{name: 'Série 1', data: [1,2,3]}]
        series = seriesData;
      }
    }

    const colors = data.colors || ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];
    const yaxisTitle = data.yaxis_title || 'Valeur';
    
    // Si donut, créer un format spécial
    if (chartType === 'donut' && categories.length > 0 && series.length > 0) {
      const donutValues = series[0].data as number[];
      return this.createDonutChartOptions(categories, donutValues, colors);
    }
    
    return this.buildChartConfig(requestedChartType, categories, series, colors, yaxisTitle);
  }

  /** Crée les options pour un graphique donut */
  private createDonutChartOptions(labels: string[], values: number[], colors: string[]): any {
    return {
      series: values,
      chart: {
        type: 'donut',
        height: 250,
        toolbar: {
          show: false
        }
      },
      labels: labels,
      colors: colors,
      dataLabels: {
        enabled: true,
        style: {
          fontSize: '10px',
          fontWeight: 600,
          colors: ['#333']
        },
        formatter: (val: any) => {
          const numVal = parseFloat(val);
          return isNaN(numVal) ? val : `${Math.round(numVal)}%`;
        }
      },
      legend: {
        show: true,
        position: 'bottom',
        fontSize: '10px',
        markers: {
          shape: 'circle'
        }
      },
      tooltip: {
        enabled: true,
        y: {
          formatter: (val: number) => val.toLocaleString('fr-FR')
        }
      },
      plotOptions: {
        pie: {
          donut: {
            size: '70%'
          }
        }
      }
    };
  }

  /** Construit la configuration finale du graphique */
  private buildChartConfig(
    chartType: string,
    categories: any[],
    series: ApexAxisChartSeries,
    colors: string[],
    yaxisTitle: string
  ): Partial<ChartOptions> {
    return {
      series: series,
      chart: {
        type: chartType as any,
        height: 250,
        toolbar: {
          show: false
        }
      },
      colors: colors,
      dataLabels: {
        enabled: chartType === 'bar',
        style: {
          fontSize: '10px',
          fontWeight: 600,
          colors: ['#333']
        },
        offsetY: chartType === 'bar' ? -15 : 0,
        formatter: function(val: any) {
          if (val === null || val === undefined) return '';
          const numVal = typeof val === 'number' ? val : parseFloat(val);
          if (isNaN(numVal)) return val;
          return numVal.toLocaleString('fr-FR');
        }
      },
      plotOptions: {
        bar: {
          columnWidth: '60%',
          distributed: false,
          borderRadius: 3,
          dataLabels: {
            position: 'top'
          }
        }
      },
      stroke: {
        width: chartType === 'line' ? 3 : 1,
        colors: chartType === 'bar' ? ['#fff'] : colors
      },
      fill: {
        type: chartType === 'area' ? 'gradient' : 'solid',
        gradient: chartType === 'area' ? {
          shadeIntensity: 1,
          opacityFrom: 0.7,
          opacityTo: 0.9,
          stops: [0, 90, 100]
        } : undefined
      },
      grid: {
        row: {
          colors: ['#fff', '#f2f2f2']
        }
      },
      xaxis: {
        categories: categories,
        labels: {
          rotate: categories.length > 7 ? -45 : 0,
          style: {
            colors: '#333',
            fontSize: '10px'
          }
        }
      },
      yaxis: {
        title: {
          text: yaxisTitle || 'Valeur',
          style: {
            fontSize: '10px'
          }
        },
        labels: {
          style: {
            fontSize: '10px'
          }
        }
      },
      tooltip: {
        enabled: true,
        shared: true,
        intersect: false
      },
      legend: {
        show: series.length > 1,
        position: 'top',
        horizontalAlign: 'right'
      }
    };
  }

  
 }
 
 