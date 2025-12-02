import { CUSTOM_ELEMENTS_SCHEMA, InjectionToken, LOCALE_ID, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { fibreRoutes } from './fibre-router.module';
import { FibreComponent } from './fibre/fibre.component'; 
import { HomeComponent } from './home/home.component';
import { RangeComponent } from './range/range.component';
import { NgApexchartsModule } from 'ng-apexcharts';
import { MapboxComponent } from './mapbox/mapbox.component';
import { ChatbotComponent } from './chatbot/chatbot.component';
import { FooterComponent } from './footer/footer.component';
import { FibredatatableComponent } from './fibredatatable/fibredatatable.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { DataComponent } from './data/data.component';
import { CarteComponent } from './carte/carte.component';
import { MapboxOccupationComponent } from './mapbox-occupation/mapbox-occupation.component';
import { ChatModule } from "../shared/chat/chat.module";
import { FooterModule } from '../shared/Footer/footer.module';
import { DrvPlaqueComponent } from './drv-plaque/drv-plaque.component';
import { DrvRaccordeComponent } from './drv-raccorde/drv-raccorde.component';
import { DrvTauxComponent } from './drv-taux/drv-taux.component';
import { InspectionComponent } from './inspection/inspection.component';

import { environment } from 'src/environments/environment';
import { MapboxIncidentComponent } from './mapbox-incident/mapbox-incident.component';
import { IncidentComponent } from './incident/incident.component';
import { DrvZonePlaqueComponent } from './drv-zone-plaque/drv-zone-plaque.component';
import { EnablerSdkModule, SdkConfig } from 'enabler-sdk-angular';
import { MapboxSaturationComponent } from './mapbox-saturation/mapbox-saturation.component';
import { SaturationComponent } from './saturation/saturation.component';
import { MapboxRecetteComponent } from './mapbox-recette/mapbox-recette.component';
import { RecetteComponent } from './recette/recette.component';


const fibreEnablerSdkConfig: SdkConfig = {
APPLICATION_NAME: 'Fibre',
APPLICATION_API_KEY: 'FWfBEKpo412LZnux8HT3LuKlYYjbjRScqzbcNA8LgK79uv-goV7U4fj9ajHml2WMRtlg3PEM8MdyE7ZoGq8LhQ',
API_ENDPOINT: environment.API_ENABLER
};




// console.log('CONFIG FOURNIE À SDK:', fibreEnablerSdkConfig);

@NgModule({

  providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' },
  ],


  
  declarations: 
  [ 
    FibreComponent,
    HomeComponent,
    RangeComponent,
    MapboxComponent,
    ChatbotComponent,
    FooterComponent,
    FibredatatableComponent,
    DataComponent,
    CarteComponent,
    MapboxOccupationComponent,
    DrvPlaqueComponent,
    DrvRaccordeComponent,
    DrvTauxComponent,
    InspectionComponent,
    MapboxIncidentComponent,
    IncidentComponent,
    DrvZonePlaqueComponent,
    MapboxSaturationComponent,
    SaturationComponent,
    MapboxRecetteComponent,
    RecetteComponent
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
    RouterModule.forChild(fibreRoutes),
    ChatModule,
    FooterModule,
    EnablerSdkModule.forChild(fibreEnablerSdkConfig)
],

  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FibreModule { }
