import { CUSTOM_ELEMENTS_SCHEMA, LOCALE_ID, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { fibreRoutes } from './fibre-router.module';
import { FibreComponent } from './fibre/fibre.component'; 
import { HomeComponent } from './home/home.component';
import { CardInfosComponent } from './card-infos/card-infos.component';
import { RangeComponent } from './range/range.component';
import { NgApexchartsModule } from 'ng-apexcharts';
import { PieComponent } from './pie/pie.component';
import { BasicComponent } from './basic/basic.component';
import { MapboxComponent } from './mapbox/mapbox.component';
import { SparklineComponent } from './sparkline/sparkline.component';
import { ChatbotComponent } from './chatbot/chatbot.component';
import { FooterComponent } from './footer/footer.component';
import { FibredatatableComponent } from './fibredatatable/fibredatatable.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';

@NgModule({

  providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],
  
  declarations: 
  [ 
    FibreComponent,
    HomeComponent,
    CardInfosComponent, 
    RangeComponent,
    PieComponent,
    BasicComponent,
    MapboxComponent,
    SparklineComponent,
    ChatbotComponent,
    FooterComponent,
    FibredatatableComponent
  ],
    

  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    NgApexchartsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    
    
    RouterModule.forChild(fibreRoutes) ,
  ],

  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FibreModule { }
