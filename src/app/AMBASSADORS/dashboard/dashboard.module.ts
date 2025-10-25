import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

// Ionic
import { IonicModule } from '@ionic/angular';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressBarModule } from '@angular/material/progress-bar';

// ApexCharts
import { NgApexchartsModule } from 'ng-apexcharts';

// Routing
import { DashboardRoutingModule } from './dashboard-routing.module';

// Components
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { InstallationStatsComponent } from './components/installation-stats/installation-stats.component';
import { AllInstallationsComponent } from './components/all-installations/all-installations.component';
import { TechnicianRankingComponent } from './components/technician-ranking/technician-ranking.component';

// Services
import { QosAmbassadorsService } from './services/qos-ambassadors.service';
import { Installation5GService } from './services/installation5g.service';
import { AmbassadeurService } from './services/ambassadeur.service';
import { GeoService } from './services/geo.service';
import { NotificationService } from './services/notification.service';

@NgModule({
  declarations: [
    DashboardComponent,
    InstallationStatsComponent,
    AllInstallationsComponent,
    TechnicianRankingComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    DashboardRoutingModule,

    // Ionic
    IonicModule,

    // Angular Material
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCheckboxModule,
    MatSelectModule,
    MatMenuModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatDialogModule,
    MatBadgeModule,
    MatProgressBarModule,
    
    // ApexCharts
    NgApexchartsModule
  ],
  providers: [
    QosAmbassadorsService,
    Installation5GService,
    AmbassadeurService,
    GeoService,
    NotificationService
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DashboardModule { }