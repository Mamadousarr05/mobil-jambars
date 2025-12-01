// 📁 src/app/shared/chat/chat.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgApexchartsModule } from 'ng-apexcharts';
import { chatService } from './chat.service';
import { ChatComponent } from './chatComponent/chat.component';

@NgModule({
  declarations: [ChatComponent],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    NgApexchartsModule
  ],
  exports: [ChatComponent],
  providers: [chatService]
})
export class ChatModule {}
