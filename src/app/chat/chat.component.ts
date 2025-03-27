import { Component, OnInit, EventEmitter, ViewChild, ElementRef, ChangeDetectorRef, Input } from '@angular/core';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { QuestionService } from '../NUR/nurServices/chatbot-service';


@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
})
export class ChatComponent implements OnInit {
  @ViewChild('scrollAnchor') scrollAnchor!: ElementRef;
  @Input() application: string = '';
 
     chatbotOptions: string[] = [];
     userInput: string = '';
     isTyping: boolean = false;
     isVisible: boolean = true;
     showScrollToBottom: boolean = false;
   @ViewChild('chatBody') chatBody!: ElementRef;
     chatHistory: { question: string; response: string }[] = [];
     displayInterval: any;
   plaintes: any;
   plaintesTotale: number = 0;
   
   currentUser: any;
   showChatbot = false;
   userId='66d0727263a1f97fb17a1035'
   userMessage = '';
   messages = [
     { sender: 'bot', text: 'Bonjour 👋 Bonjour ! Comment puis-je vous aider.' }
   ];
 
   constructor(private questionService:QuestionService, private cdr: ChangeDetectorRef,private authService:AuthenticationService) {}
 
   ngOnInit() {
     this.getCurrentUser();
    
   }
 
   getCurrentUser() {
     this.currentUser = this.authService.getUser();
     console.log('user', this.currentUser);
   }
 
  
 
 
   toggleChat() {
     if (this.showChatbot) {
       // Ajoute une légère pause avant de cacher complètement pour l'effet d'animation
       setTimeout(() => {
         this.showChatbot = false;
       }, 200);
     } else {
       this.showChatbot = true;
     }
   }
 
   animateResponseDisplay(response: string): void {
     let index = 0;
     let displayText = '';
     this.isTyping = true;
     const interval = 50; // Vitesse d'affichage des caractères
 
     if (this.displayInterval) {
       clearInterval(this.displayInterval);
     }
 
     this.displayInterval = setInterval(() => {
       displayText += response.charAt(index);
       this.chatHistory[this.chatHistory.length - 1].response = displayText;
       this.cdr.detectChanges(); // Met à jour l'affichage pour chaque caractère
       index++;
 
       // Arrêter l'animation de "typing" dès que la réponse commence à s'afficher
       if (index === 1) {
         this.isTyping = false;
         this.scrollToBottom();
       }
 
       // Fin de l'affichage de la réponse
       if (index === response.length) {
         clearInterval(this.displayInterval);
         this.scrollToBottom(); // Assure un scroll à la fin de l'affichage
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
   }
 
   handleOptionClick(option: string): void {
     this.sendQuestion(option);
   }
   historique:{role : string, content: string  }[] = [];
   messagesIA: { text: string, sender: 'user' | 'bot' }[] = [];
   sendQuestion(question: string): void {
     if (this.displayInterval) {
         clearInterval(this.displayInterval);
     }
 
     this.isTyping = true;
     this.chatHistory.push({ question, response: '' });
 
     this.messagesIA.push({ text: question, sender: 'user' });
 
     const chatRequest = {
      question: question,
      application: this.application, 
      historique: this.historique,
      user: this.currentUser.email,
    };
    
 
     console.log('📨 Envoi de la question :', chatRequest);
 
     this.questionService.sendQuestion(chatRequest).subscribe(
         (response) => {
             console.log("📩 Réponse brute du chatbot :", response);
 
             // Vérification et extraction du message
             let botResponse = response?.answer?.message;  // Extraire uniquement le message
 
             
 
             botResponse = botResponse
                 .replace(/\*/g, '') // Supprimer les caractères spéciaux
                 .replace(/\/n/g, '<br>'); // Remplacer les sauts de ligne
 
             // Ajout de l'historique
             this.historique.push({ role: 'user', content: chatRequest.question });
             this.historique.push({ role: "assistant", content: botResponse });
 
             this.messagesIA.push({ text: '', sender: 'bot' });
 
             this.animateResponseDisplay(botResponse);
         },
         (error) => {
             console.error("❌ Erreur lors de l'envoi de la question :", error);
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
 
  
 }
 function Output(): (target: ChatComponent, propertyKey: "close") => void {
   throw new Error('Function not implemented.');
 }
 