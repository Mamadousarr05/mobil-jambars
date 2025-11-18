import { NgModule , CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouteReuseStrategy } from '@angular/router';
import { HttpClientModule, provideHttpClient, withInterceptors } from '@angular/common/http';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { JwtModule } from '@auth0/angular-jwt';
import { IonicStorageModule } from '@ionic/storage-angular';
import { IonicSlides } from '@ionic/angular';
import { ServiceWorkerModule } from '@angular/service-worker';
import localeFr from '@angular/common/locales/fr'; // Importation des données locales françaises

import {DatePipe, registerLocaleData} from '@angular/common';

// Angular Material Core
import { MatIconModule } from '@angular/material/icon';


import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NavbarComponent } from './nav-bar/nav-bar.component';
import { SiteDetailComponent } from './pages/sites/site-detail/site-detail.component';
import { InspectionComponent } from './pages/inspections/inspections.component';
import { ModalInspectionComponent } from './_modals/modal-inspection/modal-inspection.component';
import { Camera } from '@awesome-cordova-plugins/camera/ngx';
import { InspectionDetailComponent } from './pages/inspections/inspection-detail/inspection-detail.component';
import { TachesSiteComponent } from './pages/sites/site-detail/taches-site/taches-site.component';
import { DetailTacheComponent } from './pages/sites/site-detail/taches-site/detail-tache/detail-tache.component';
import { CandidatsComponent } from './pages/sites/candidats/candidats.component';
import { DetailsCandidatsComponent } from './pages/sites/candidats/details-candidats/details-candidats.component';
import { HttpTokenInterceptor } from './services/_interceptors/http-token.interceptor';
import { NurModule } from './NUR/nur.module';
import { environment } from 'src/environments/environment';
import { TachesComponent } from './pages/taches/taches.component';
import { NavFooterComponent } from './shared/Footer/nav-footer/nav-footer.component';
import { CellulesComponent } from './pages/cellules/cellules.component';
import { AcceuilComponent } from './pages/acceuil/acceuil.component';
import { NgApexchartsModule } from 'ng-apexcharts';// import { SwiperModule } from 'swiper/angular';
import { MapSitesComponent } from './pages/sites/map-sites/map-sites.component';
import { ListProcessComponent } from './pages/process/list-process/list-process.component';
import { AddProcessComponent } from './pages/process/add-process/add-process.component';
import { AddTacheJourComponent } from './pages/process/taches/add-tache-jour/add-tache-jour.component';
import { DeatilTacheComponent } from './pages/process/taches/deatil-tache/deatil-tache.component';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ListPaComponent } from './pages/process/pa/list-pa/list-pa.component';
import { AddPaComponent } from './pages/process/pa/add-pa/add-pa.component';
import { EditProcessComponent } from './pages/process/edit-process/edit-process.component';
import { ModalTraitementComponent } from './pages/process/pa/modal-traitement/modal-traitement.component';
import { SkeletonModule } from 'primeng/skeleton';
import { DashboardTabsComponent } from './pages/dashboard-tabs/dashboard-tabs.component';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { OverlayModule } from '@angular/cdk/overlay';
import { MesPaComponent } from './pages/process/pa/mes-pa/mes-pa.component';
import { HistoriquePaComponent } from './pages/process/pa/historique-pa/historique-pa.component';
// import { SwiperModule } from 'swiper/angular';
// import { GoogleMap } from '@capacitor/google-maps';

export function tokenGetter() {
  return localStorage.getItem('token');
}
registerLocaleData(localeFr, 'fr-FR'); // Enregistrement des données locales pour 'fr-FR'


@NgModule({

  declarations: [
    AppComponent,
    NavbarComponent,
    SiteDetailComponent,
    InspectionComponent,
    ModalInspectionComponent,
    InspectionDetailComponent,
    TachesSiteComponent,
    DashboardComponent,
    DetailTacheComponent,
    CandidatsComponent,
    DetailsCandidatsComponent,
    TachesComponent,
    CellulesComponent,
   
    AcceuilComponent,
    ListProcessComponent,
    AddProcessComponent, 
    AddTacheJourComponent,
    DeatilTacheComponent,
    ListPaComponent,
    AddPaComponent,
    EditProcessComponent,
    ModalTraitementComponent,
    DashboardTabsComponent,
    MesPaComponent,
    HistoriquePaComponent
    

  ],
 
  imports: [

    BrowserModule,
    BrowserAnimationsModule, // Nécessaire pour Angular Material
    IonicModule.forRoot(),
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    
    IonicStorageModule.forRoot(),
    FormsModule,             // << obligatoire pour ngModel
    ReactiveFormsModule ,     // << obligatoire pour reactive forms
    NgApexchartsModule,
    AutoCompleteModule,
    NgApexchartsModule,
    // Angular Material
    MatIconModule,
    SkeletonModule,
 OverlayModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: environment.production,
    }),

    JwtModule.forRoot({
      config: {
        tokenGetter,
      },
    }),
  
  ],

  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
     provideHttpClient(withInterceptors([HttpTokenInterceptor])),
    Camera,DatePipe
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppModule {}
