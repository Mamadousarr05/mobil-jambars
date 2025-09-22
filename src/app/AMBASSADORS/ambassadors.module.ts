import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AmbassadorsRoutingModule } from './ambassadors-routing.module';
import { AmbassadorsComponent } from './ambassadors.component';

@NgModule({
  declarations: [
    AmbassadorsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    AmbassadorsRoutingModule,
    
    // Angular Material
    MatButtonModule,
    MatIconModule
  ]
})
export class AmbassadorsModule { }