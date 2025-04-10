import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NavFooterComponent } from './nav-footer/nav-footer.component';
import { RouterModule } from '@angular/router';



@NgModule({
  declarations: [NavFooterComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule.forRoot(),
    RouterModule
       
  ],
  exports: [NavFooterComponent] ,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FooterModule { }
