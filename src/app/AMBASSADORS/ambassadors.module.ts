import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AmbassadorsRoutingModule } from './ambassadors-routing.module';
import { AmbassadorsComponent } from './ambassadors.component';

@NgModule({
  declarations: [
    AmbassadorsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    AmbassadorsRoutingModule
  ]
})
export class AmbassadorsModule { }