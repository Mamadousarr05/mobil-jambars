import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FibreComponent } from './fibre/fibre.component';
import { HomeComponent } from './home/home.component';
import { DataComponent } from './data/data.component';
import { CarteComponent } from './carte/carte.component';


export const fibreRoutes: Routes = [
  
  {
    path: '',
    component: HomeComponent,
    children: [
      {
        path: '',
        redirectTo: 'home', // or whatever default subview you want
        pathMatch: 'full'
      },
      {
        path: 'data',
        component: DataComponent
      },
      {
        path: 'carte',
        component: CarteComponent
      }
    ]
  }
    
];


