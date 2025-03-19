import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FibreComponent } from './fibre/fibre.component';
import { HomeComponent } from './home/home.component';


export const fibreRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'fibre',
        component: FibreComponent
      },
      {
        path: 'home',
        component: HomeComponent
      }
    ]
  }
];


