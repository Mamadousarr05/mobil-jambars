import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatComponent } from './chat/chat.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';



@NgModule({
  declarations: [ChatComponent],
  imports: [
     CommonModule,
    
    FormsModule,
    ReactiveFormsModule,
        IonicModule,
       
  ],
  exports: [ChatComponent] 
})
export class ChatModule { }
