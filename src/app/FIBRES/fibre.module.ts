import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RouterModule } from '@angular/router';


import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { fibreRoutes } from './fibre-router.module';
import { FibreComponent } from './fibre/fibre.component'; 
import { ChatModule } from '../shared/chat/chat.module';

@NgModule({
  declarations: [ FibreComponent],
  imports: [
    CommonModule,
    ChatModule,
FormsModule,
ReactiveFormsModule,
    IonicModule,
     RouterModule.forChild(fibreRoutes) ,
  ]
})
export class FibreModule { }
