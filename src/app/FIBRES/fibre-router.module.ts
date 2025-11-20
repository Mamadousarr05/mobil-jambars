import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FibreComponent } from './fibre/fibre.component';
import { HomeComponent } from './home/home.component';
import { DataComponent } from './data/data.component';
import { CarteComponent } from './carte/carte.component';
import { InspectionComponent } from './inspection/inspection.component';
import { IncidentComponent } from './incident/incident.component';
import { SaturationComponent } from './saturation/saturation.component';
import { prestataireGuard } from '../services/_guard/prestataire.guard';




 
 
export const fibreRoutes: Routes = [
  {
    path: '',
    children: [
     /*  {
        path: 'fibre',
        component: FibreComponent
      }, */
      {
        path: 'home',
        component: HomeComponent
      },
      {
        path: 'data',
        component: DataComponent,
        canActivate: [prestataireGuard]
      },
      {
        path: 'carte',
        component: CarteComponent,
        canActivate: [prestataireGuard]
      },

      {
        path: 'inspection',
        component: InspectionComponent,
        canActivate: [prestataireGuard]
      },

      {
        path: 'incident',
        component: IncidentComponent,
        canActivate: [prestataireGuard]
      },

      {
        path: 'saturation',
        component: SaturationComponent
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(fibreRoutes)],
  exports: [RouterModule]
})
export class FibreRouterModule {}


