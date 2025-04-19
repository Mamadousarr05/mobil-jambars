import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { HomePage } from './home.page';
import { ChatModule } from 'src/app/shared/chat/chat.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ChatModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: HomePage
      }
      
    ])
  ],
  declarations: [HomePage]
})
export class HomePageModule { }
