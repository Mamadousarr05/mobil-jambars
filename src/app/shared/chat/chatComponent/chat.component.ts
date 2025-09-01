import { Component, OnInit, EventEmitter, ViewChild, ElementRef, ChangeDetectorRef,Output, Input } from '@angular/core';
import { QuestionService } from 'src/app/NUR/nurServices/chatbot-service';
import { chatService } from './../chat.service';

import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { Geolocation } from '@capacitor/geolocation';

import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AlertController, Platform } from '@ionic/angular';
interface ChatMessage {
  sender?: 'user' | 'bot';
  type?: 'ping' | 'chunk' | 'done';
  question?: string;
  response?: string;
  audioBlob?: Blob;
  isAudio?: boolean;
  audioUrl?: string;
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

    // Récupère le dernier message bot
    const lastBotMsg = this.chatHistory[this.chatHistory.length - 1];
   if (lastBotMsg?.sender === 'bot' && lastBotMsg.response) {
    if (!this.localisationTriggered &&
        (lastBotMsg.response.includes('Veuillez activer votre localisation ?') ||
         (lastBotMsg.response.includes('latitude') && lastBotMsg.response.includes('longitude')))) {
      this.localisationTriggered = true;
      setTimeout(() => this.getPositionUser(), 300);
    }
  this.animateResponseDisplay(lastBotMsg.response);
}

    this.cdr.detectChanges();
    this.scrollToBottom();
  }
}



sendQuestion(question: string, isFromAudio: boolean = false): void {
  if (!question.trim()) return;

  this.isTyping = true;
  this.localisationTriggered = false;

  if (!isFromAudio) {
    this.chatHistory.push({ sender: 'user', question });
  }

  const chatRequest = {
    question,
    historique: this.historique,
    user: this.currentUser.email,
    application: this.application?.trim() || undefined
  };

  this.chatService.sendQuestionStreamed(chatRequest).then(async reader => {
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(l => l.trim());

      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);
          this.handleStream(parsed);
        } catch (err) {
          console.error('Erreur parsing chunk', err, line);
        }
      }
    }

    this.isTyping = false;
  }).catch(err => {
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
   historique:{role : string, content: string  }[] = [];
   messagesIA: { text: string, sender: 'user' | 'bot' }[] = [];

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
        this.historique.push({ role: 'user', content: question });
        this.historique.push({ role: 'assistant', content: fullResponse });
        return;
      }

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(l => l.trim());

      for (const line of lines) {
        // ✅ Ignore toute ligne qui n’est pas du JSON valide
        if (!line.trim().startsWith('{') || !line.trim().endsWith('}')) {
          console.warn('⏭ Ignoré car pas JSON:', line);
          continue;
        }

        try {
          const parsed = JSON.parse(line);

          // 🔥 Gestion des types ping/chunk/done
          this.handleStream(parsed);

          // 📌 Accumule la réponse si c’est un chunk
          if (parsed.type === 'chunk') {
            fullResponse += parsed.answer;
          }

        } catch (err) {
          console.error('Erreur parsing chunk:', err, line);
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


  
 }
 
 