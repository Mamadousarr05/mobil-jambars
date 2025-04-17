import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FibreComponent } from './fibre/fibre.component';
import { HomeComponent } from './home/home.component';
import { DataComponent } from './data/data.component';
import { CarteComponent } from './carte/carte.component';
import { AppComponent } from '../app.component';


export const fibreRoutes: Routes = [
  {
    path: 'fibres',
    component: FibreComponent, // a shared layout component
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: HomeComponent },
      { path: 'data', component: DataComponent },
      { path: 'carte', component: CarteComponent }
    ]
  },
  { path: '', redirectTo: 'fibres/home', pathMatch: 'full' }
];


