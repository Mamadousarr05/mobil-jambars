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
  }

 
}
