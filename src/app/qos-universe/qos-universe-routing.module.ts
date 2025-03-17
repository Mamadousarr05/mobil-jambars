import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PlainteComponent } from './plainte/plainte.component';

export const qosRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'plaintes',
        component: PlainteComponent
      }
    ]
  }
];


