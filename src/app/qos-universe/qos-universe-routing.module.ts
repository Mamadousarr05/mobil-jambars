import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PlainteComponent } from './plainte/plainte.component';
import { DetailsPlainteComponent } from './plainte/details-plainte/details-plainte.component';

export const qosRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'plaintes',
        component: PlainteComponent
      }
    ]
  },
   {
    path: '',
    children: [
      {
        path: 'plainte-details/:idplainte',
        component: DetailsPlainteComponent
      }
    ]
  }
];


