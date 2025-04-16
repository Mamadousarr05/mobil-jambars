import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FibreComponent } from './fibre/fibre.component';
import { HomeComponent } from './home/home.component';
import { DataComponent } from './data/data.component';
import { CarteComponent } from './carte/carte.component';


export const fibreRoutes: Routes = [
  {
    path: '',
    component: FibreComponent, // acts as layout/shell
    children: [
      {
        path: 'home',
        component: HomeComponent,
        runGuardsAndResolvers: 'always'
      },
      {
        path: 'data',
        component: DataComponent,
        runGuardsAndResolvers: 'always'
      },
      {
        path: 'carte',
        component: CarteComponent,
        runGuardsAndResolvers: 'always'
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      }
    ]
  }
];



