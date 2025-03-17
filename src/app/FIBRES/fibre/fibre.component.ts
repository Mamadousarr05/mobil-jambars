import { Component, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { QuestionService } from 'src/app/NUR/nurServices/chatbot-service';


@Component({
  selector: 'app-fibre',
  templateUrl: './fibre.component.html',
  styleUrls: ['./fibre.component.scss']
})
export class FibreComponent {
  chatbotOptions: string[] = [];
  userInput: string = '';
  isTyping: boolean = false;
  isVisible: boolean = true;
  showScrollToBottom: boolean = false;
  chatHistory: { question: string; response: string }[] = [];
  displayInterval: any;
  historique: { role: string, content: string }[] = [];
  messagesIA: { text: string, sender: 'user' | 'bot' }[] = [];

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
      
      historique: this.historique,
    };
console.log('question',chatRequest);

    this.questionService.sendQuestion(chatRequest).subscribe(
      (response) => {
        const botResponse = (response.answer || 'Réponse reçue.')
          .replace(/\*/g, '')
          .replace(/\/n/g, '<br>');

        this.historique.push({ role: 'user', content: chatRequest.question });
        this.historique.push({ role: "assistant", content: response?.answer });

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

  sendMessage(): void {
    if (this.userInput.trim()) {
      this.sendQuestion(this.userInput.trim());
      this.userInput = '';
    }
  }
}
