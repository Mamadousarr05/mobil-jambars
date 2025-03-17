import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RouterModule } from '@angular/router';


import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { fibreRoutes } from './fibre-router.module';
import { FibreComponent } from './fibre/fibre.component'; 

@NgModule({
  declarations: [ FibreComponent,],
  imports: [
    CommonModule,
FormsModule,
ReactiveFormsModule,
    IonicModule,
     RouterModule.forChild(fibreRoutes) ,
  ]
})
export class FibreModule { }
