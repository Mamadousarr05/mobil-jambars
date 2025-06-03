import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule, } from '@ionic/angular';

import { SitePageRoutingModule } from './site-routing.module';

import { SitePage } from './site.page';
import { LoadingScreenComponent } from '../loading-screen/loading-screen.component';
import { MapSitesComponent } from './map-sites/map-sites.component';

@NgModule({
  declarations: [SitePage,LoadingScreenComponent,MapSitesComponent],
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
