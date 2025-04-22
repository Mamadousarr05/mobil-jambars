import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ChatComponent } from './chat/chat.component';
import { chatService } from './chat.service';


@NgModule({
  declarations: [ChatComponent],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
  ],
  exports: [ChatComponent], // Exporte pour pouvoir utiliser ailleurs
  providers: [chatService]  // Si tu veux déclarer le service ici
})
export class ChatModule {}
