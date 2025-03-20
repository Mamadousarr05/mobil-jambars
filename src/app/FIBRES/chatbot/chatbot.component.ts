import { ChangeDetectorRef, Component, ElementRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { QuestionService } from 'src/app/NUR/nurServices/chatbot-service';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.scss'],
})
export class ChatbotComponent  implements OnInit {
  isVisible: boolean = true;
    @Output() close = new EventEmitter<void>(); 
    chatbotOptions: string[] = [];
    userInput: string = '';
    isTyping: boolean = false;
    showScrollToBottom: boolean = false;
  
    chatHistory: { question: string; response: string }[] = [];
    displayInterval: any;
    @ViewChild('chatBody') chatBody!: ElementRef;
  
    constructor(private questionService: QuestionService, private cdr: ChangeDetectorRef) {}
  
    ngOnInit(): void {
      this.loadQuestions();
    }
  
    loadQuestions(): void {
      this.questionService.getQuestions().subscribe(
        (response) => {
          this.chatbotOptions = response.questions;
        },
        (error) => {
          console.error('Erreur lors de la récupération des questions:', error);
        }
      );
    }

    showChatbot:Boolean=false
  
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
        application: "ftth",
        context: "",
        historique:this.historique,
      
        
      };
      this.questionService.sendQuestion(chatRequest).subscribe(
        (response) => {
          const botResponse = (response.answer || 'Réponse reçue.')
          .replace(/\*/g, '') 
          .replace(/\/n/g, '<br>'); 
          this.historique.push({ role: 'user', content:chatRequest.question  })
          this.historique.push({ role: "assistant", content: response?.answer })
          this.messagesIA.push({ text: '', sender: 'bot' });
          this.animateResponseDisplay(botResponse);
        },
        (error) => {
          console.error('Erreur lors de l\'envoi de la question:', error);
          this.animateResponseDisplay('Une erreur est survenue.');
        }
      );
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
        this.chatHistory[this.chatHistory.length - 1].response = displayText;
        this.cdr.detectChanges(); 
        index++;
        if (index === 1) {
          this.isTyping = false;
        }
        if (index === response.length) {
          clearInterval(this.displayInterval);
        }
      }, interval);
    }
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
  
    sendMessage(): void {
      if (this.userInput.trim()) {
        this.sendQuestion(this.userInput.trim());
        this.userInput = '';
      }
    }



}
