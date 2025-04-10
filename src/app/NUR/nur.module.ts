import { CUSTOM_ELEMENTS_SCHEMA, LOCALE_ID, NgModule } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, registerLocaleData, TitleCasePipe } from '@angular/common';
import { ChartComponent, NgApexchartsModule } from 'ng-apexcharts';

import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { nurRoutes } from './nur-routing.module';
import { NurViewsComponent } from './nur-views/nur-views.component';
import { ChatbotComponent } from './chatbot/chatbot.component';
import { MapComponent } from './map/map.component';
import { HeatmapComponent } from './heatmap/heatmap.component';
import { NurSitesComponent } from './nur-sites/nur-sites.component';
import { ChartDoubleComponent } from './chart-double/chart-double.component';
import { SkeletonComponent } from './skeleton/skeleton.component';
import { ChatModule } from '../shared/chat/chat.module';
import { NavFooterComponent } from '../shared/Footer/nav-footer/nav-footer.component';
import { FooterModule } from '../shared/Footer/footer.module';





@NgModule({
  providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],

  declarations: [
   NurViewsComponent,
   ChatbotComponent,
   MapComponent,
   HeatmapComponent,
   NurSitesComponent,
   ChartDoubleComponent,
   SkeletonComponent
 
  ],
  imports: [
    CommonModule,
    NgApexchartsModule,
    ChatModule,
    RouterModule.forChild(nurRoutes),
    FormsModule,
    FooterModule,
    CurrencyPipe, DatePipe, TitleCasePipe
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class NurModule { }
