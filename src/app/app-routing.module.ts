import { QosUniverseModule } from './qos-universe/qos-universe.module';
import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { authGuard } from '../app/services/_guard/auth.guard';
import { SiteDetailComponent } from './pages/sites/site-detail/site-detail.component';
import { InspectionComponent } from './pages/inspections/inspections.component';
import { InspectionDetailComponent } from './pages/inspections/inspection-detail/inspection-detail.component';
import { TachesSiteComponent } from './pages/sites/site-detail/taches-site/taches-site.component';
import { DetailTacheComponent } from './pages/sites/site-detail/taches-site/detail-tache/detail-tache.component';
import { CandidatsComponent } from './pages/sites/candidats/candidats.component';
import { DetailsCandidatsComponent } from './pages/sites/candidats/details-candidats/details-candidats.component';
import { LoadingScreenComponent } from './pages/loading-screen/loading-screen.component';
import { TachesComponent } from './pages/taches/taches.component';
import { AcceuilComponent } from './pages/acceuil/acceuil.component';
import { CellulesComponent } from './pages/cellules/cellules.component';
import { ListProcessComponent } from './pages/process/list-process/list-process.component';
import { AddProcessComponent } from './pages/process/add-process/add-process.component';
import { AddTacheJourComponent } from './pages/process/taches/add-tache-jour/add-tache-jour.component';
import { DeatilTacheComponent } from './pages/process/taches/deatil-tache/deatil-tache.component';
import { ListPaComponent } from './pages/process/pa/list-pa/list-pa.component';
import { AddPaComponent } from './pages/process/pa/add-pa/add-pa.component';
import { DashboardTabsComponent } from './pages/dashboard-tabs/dashboard-tabs.component';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { MesPaComponent } from './pages/process/pa/mes-pa/mes-pa.component';
import { HistoriquePaComponent } from './pages/process/pa/historique-pa/historique-pa.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
    // canActivate: [authGuard],
  },
  {
    path: 'home',
    loadChildren: () =>
      import('./pages/home/home.module').then((m) => m.HomePageModule),
    canActivate: [authGuard],
  },

  
    { path: 'dashboard', component: DashboardComponent },

  {
    path: 'welcome',
    component:LoadingScreenComponent,
    canActivate: [authGuard],
  },
  {
    path: 'acceuil',
    component: AcceuilComponent,
    canActivate: [authGuard],
  },
  {
    path: 'cellules',
    component: CellulesComponent,
    canActivate: [authGuard],
  },
  {
    path: 'site-detail/:id',
    component: SiteDetailComponent,
    canActivate: [authGuard],
  },

  {
    path: 'login',
    loadChildren: () =>
      import('./login/login.module').then((m) => m.LoginPageModule),
  },
  {
    path: 'site',
    loadChildren: () =>
      import('./pages/sites/site.module').then((m) => m.SitePageModule),
    canActivate: [authGuard],
  },
  {
    path: 'inspection/:siteId',
    component: InspectionComponent,
    canActivate: [authGuard],
  },
  {
    path: 'tickets',
    component: TachesComponent,
    canActivate: [authGuard],
  },
  {
    path: 'process',
    component: ListProcessComponent,
    canActivate: [authGuard],
  },

  {
    path: 'pa/:processId',
    component: ListPaComponent,
    canActivate: [authGuard],
  },

  {
    path: 'mes-pa',
    component: MesPaComponent,
    canActivate: [authGuard],
  },

   {
    path: 'historique-pa',
    component: HistoriquePaComponent,
    canActivate: [authGuard],
  },

  {
    path: 'add-process',
    component: AddProcessComponent,
    canActivate: [authGuard],
  },

   {
    path: 'taches-operation/:id',
    component: AddTacheJourComponent,
    canActivate: [authGuard],
  },

  {
    path: 'detail-tache/:id',
    component: DeatilTacheComponent,
    canActivate: [authGuard],
  },

  {
    path: 'nur',
    loadChildren: () => import('./NUR/nur.module').then(m => m.NurModule),
    data: { roles: ['ROLE_ADMIN','ROLE_NUR','ROLE_NUR_ADMIN'] }
  },
  {
    path: 'qos-universe',
    loadChildren: () => import('./qos-universe/qos-universe.module').then(m => m.QosUniverseModule),
    // data: { roles: ['ROLE_ADMIN','ROLE_NUR','ROLE_NUR_ADMIN'] }
  },
  {
    path: 'fibres',
    loadChildren: () => import('./FIBRES/fibre.module').then(m => m.FibreModule),
     data: { roles: ['ROLE_ADMIN','ROLE_NUR','ROLE_NUR_ADMIN'] }
  },


  {
    path: 'edf',
    loadChildren: () => import('./EDF/edf.module').then(m => m.EdfModule),
    // data: { roles: ['ROLE_ADMIN','ROLE_NUR','ROLE_NUR_ADMIN'] }
  },
  {
    path: 'ambassadors',
    loadChildren: () => import('./AMBASSADORS/ambassadors.module').then(m => m.AmbassadorsModule),
    // data: { roles: ['ROLE_ADMIN','ROLE_QOS_AMBASSADOR'] }
  },
  {
    path: 'candidats/:siteId',
    component: CandidatsComponent,
    canActivate: [authGuard],
  },
  {
    path: 'taches-site/:siteId',
    component: TachesSiteComponent,
    canActivate: [authGuard],
  },
  {
    path: 'tache-detail/:tacheId',
    component: DetailTacheComponent,
    canActivate: [authGuard],
  },
  {
    path: 'details-candidat/:id;siteId=:siteId',
    component: DetailsCandidatsComponent,
  },
  {
    path: 'details-candidat/:id',
    component: DetailsCandidatsComponent,
    canActivate: [authGuard],
  },
  {
    path: 'details-inspection/:id',
    component: InspectionDetailComponent,
    canActivate: [authGuard],
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules, onSameUrlNavigation: 'reload' }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}