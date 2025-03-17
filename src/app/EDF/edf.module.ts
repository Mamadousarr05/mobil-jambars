import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { edfRoutes } from './edf-router.module';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
FormsModule,
ReactiveFormsModule,
    IonicModule,
     RouterModule.forChild(edfRoutes) ,
  ]
})
export class EdfModule { }
