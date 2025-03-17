import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { HomePage } from './home.page';
import { authGuard } from 'src/app/services/_guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: HomePage,
    // canActivate: [authGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HomePageRoutingModule {}
