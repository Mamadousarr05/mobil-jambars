import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardSiteComponent } from './home/dashboard-site/dashboard-site.component';

export const mpSitesRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'home',
        component: DashboardSiteComponent
      }
    
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(mpSitesRoutes)],
  exports: [RouterModule]
})

export class MPSITERoutingModule { }
