import { chatService } from './../chat.service';
import { Component, OnInit, EventEmitter, ViewChild, ElementRef, ChangeDetectorRef,Output, Input } from '@angular/core';
import { QuestionService } from 'src/app/NUR/nurServices/chatbot-service';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';

import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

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
  
   hasRecordedAudio: boolean = false;
recordedBlob: Blob | null = null;

   currentUser: any;
   showChatbot = false;
   userId='66d0727263a1f97fb17a1035'
   userMessage = '';
   messages = [
     { sender: 'bot', text: 'Bonjour 👋 Bonjour ! Comment puis-je vous aider.' }
   ];
   chatHistory: { question?: string; response?: string; audioBlob?: Blob; isAudio?: boolean; audioUrl?: string }[] = [];

 
   constructor(private questionService:QuestionService, private cdr: ChangeDetectorRef,private authService:AuthenticationService,private  chatService:chatService,private sanitizer: DomSanitizer) {}
 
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
     console.log('user', this.currentUser);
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

 
   animateResponseDisplay(response: string): void {
    let index = 0;
    let displayText = '';
    this.isTyping = true;
    const interval = 50;
  
    if (this.displayInterval) {
      clearInterval(this.displayInterval);
    }
  
    this.displayInterval = setInterval(() => {
      displayText += response.charAt(index);
  
      // ⚠️ Trouver le dernier élément non encore rempli de réponse
      for (let i = this.chatHistory.length - 1; i >= 0; i--) {
        if (!this.chatHistory[i].response) {
          this.chatHistory[i].response = displayText;
          break;
        }
      }
  
      this.cdr.detectChanges();
      index++;
  
      if (index === 1) {
        this.isTyping = false;
        this.scrollToBottom();
      }
  
      if (index === response.length) {
        clearInterval(this.displayInterval);
        this.scrollToBottom();
      }
    }, interval);
  }
  
 
   // 🔥 Fonction pour scroller automatiquement vers le bas
   private scrollToBottom(): void {
     setTimeout(() => {
       if (this.scrollAnchor) {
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
   sendQuestion(question: string, isFromAudio: boolean = false): void {
    if (this.displayInterval) {
      clearInterval(this.displayInterval);
    }
  
    this.isTyping = true;
  
    // Si ce n’est pas un message vocal, on l’ajoute à l’historique
    if (!isFromAudio) {
      this.chatHistory.push({ question, response: '' });
    }
  
    const chatRequest = {
      question: question,
      application: this.application,
      historique: this.historique,
      user: this.currentUser.email,
    };
  
    this.questionService.sendQuestion(chatRequest).subscribe(
      (response) => {
        if (typeof response?.answer === 'object' && response?.answer !== null) {
          let botResponse = response?.answer?.message || 'Pas de réponse';
          botResponse = botResponse.replace(/\*/g, '').replace(/\/n/g, '<br>');
    
          this.historique.push({ role: 'user', content: question });
          this.historique.push({ role: "assistant", content: botResponse });
    
          // ✅ on ajoute la réponse au bon message dans le `chatHistory`
          for (let i = this.chatHistory.length - 1; i >= 0; i--) {
            if (!this.chatHistory[i].response) {
              this.chatHistory[i].response = botResponse;
              break;
            }
          }
    
          this.animateResponseDisplay(botResponse);
          // Si c'est un objet, vous pouvez gérer cela ici (ex. : accéder à une propriété spécifique)
        } else if (typeof response?.answer === 'string') {
          let botResponse = response?.answer || 'Pas de réponse';
          botResponse = botResponse.replace(/\*/g, '').replace(/\/n/g, '<br>');
    
          this.historique.push({ role: 'user', content: question });
          this.historique.push({ role: "assistant", content: botResponse });
    
          // ✅ on ajoute la réponse au bon message dans le `chatHistory`
          for (let i = this.chatHistory.length - 1; i >= 0; i--) {
            if (!this.chatHistory[i].response) {
              this.chatHistory[i].response = botResponse;
              break;
            }
          }
    
          this.animateResponseDisplay(botResponse);
          // Si c'est une chaîne, on l'utilise directement
        } 
       
      },
      (error) => {
        console.error("❌ Erreur chatbot :", error);
        this.animateResponseDisplay('Une erreur est survenue.');
      }
    );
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
 
 