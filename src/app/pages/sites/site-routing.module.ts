import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SitePage } from './site.page';
import { authGuard } from 'src/app/services/_guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: SitePage,
    canActivate: [authGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SitePageRoutingModule {}
