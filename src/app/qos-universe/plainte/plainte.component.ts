import { ChangeDetectorRef, Component, ElementRef, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { PlainteService } from '../qos-service/plainte.service';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { Router } from '@angular/router';
import { QuestionService } from 'src/app/NUR/nurServices/chatbot-service';

@Component({
  selector: 'app-plainte',
  templateUrl: './plainte.component.html',
  styleUrls: ['./plainte.component.scss'],
})
export class PlainteComponent implements OnInit {
  @ViewChild('scrollAnchor') scrollAnchor!: ElementRef;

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
    { sender: 'bot', text: 'Bonjour 👋! Décris ton problème et je vais t’aider à déposer une plainte.' }
  ];

  constructor(private plainteService: PlainteService, private authService: AuthenticationService, private router: Router,private questionService:QuestionService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.getCurrentUser();
    this.getPlaintes()
  }

  getCurrentUser() {
    this.currentUser = this.authService.getUser();
    console.log('user', this.currentUser);
  }

  getPlaintes() {
    this.plainteService.getUserPlaintes(this.currentUser.email).subscribe(
      (res: any) => {
        this.plaintes = res;
        console.log('plaintes', this.plaintes);
        this.plaintesTotale = res.length;
      },
      (error: any) => {
        console.error(error);
      }
    );
  }

  goToPlainteDetails(plainteId: string): void {
    this.router.navigate(["qosUniverse/plainte", plainteId]);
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
        application: "plaintes",
        historique: this.historique,
        user:this.currentUser.email,
    };

    console.log('📨 Envoi de la question :', chatRequest);

    this.questionService.sendQuestion(chatRequest).subscribe(
        (response) => {
            console.log("📩 Réponse brute du chatbot :", response);

            // Vérification et extraction du message
            console.log('response',response?.answer)
            if (typeof response?.answer === 'object' && response?.answer !== null) {
  console.log('✅ C’est un objet :', response.answer);
  let botResponse = response?.answer?.message; botResponse = botResponse
  .replace(/\*/g, '') // Supprimer les caractères spéciaux
  .replace(/\/n/g, '<br>'); 
  this.historique.push({ role: 'user', content: chatRequest.question });
  this.historique.push({ role: "assistant", content: botResponse });

  this.messagesIA.push({ text: '', sender: 'bot' });

  this.animateResponseDisplay(botResponse);
} else if (typeof response?.answer === 'string') {
  console.log('✅ C’est une chaîne de caractères :', response.answer);
  let botResponse = response?.answer?.message;
  botResponse = botResponse
  .replace(/\*/g, '') // Supprimer les caractères spéciaux
  .replace(/\/n/g, '<br>'); 
  this.historique.push({ role: 'user', content: chatRequest.question });
  this.historique.push({ role: "assistant", content: botResponse });

  this.messagesIA.push({ text: '', sender: 'bot' });

  this.animateResponseDisplay(botResponse);
} else {
  console.log('❌ Ce n’est ni un objet ni une string, ou c’est undefined/null');
}



              // Extraire uniquement le message
            

           // Remplacer les sauts de ligne

            // Ajout de l'historique
           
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
function Output(): (target: PlainteComponent, propertyKey: "close") => void {
  throw new Error('Function not implemented.');
}

