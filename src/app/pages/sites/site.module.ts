import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule, } from '@ionic/angular';

import { SitePageRoutingModule } from './site-routing.module';

import { SitePage } from './site.page';
import { LoadingScreenComponent } from '../loading-screen/loading-screen.component';

@NgModule({
  declarations: [SitePage,LoadingScreenComponent],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    
   
    ReactiveFormsModule,
    SitePageRoutingModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
  
 
})
export class SitePageModule {}
