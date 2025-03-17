import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NurViewsComponent } from './nur-views/nur-views.component';
import { ChatbotComponent } from './chatbot/chatbot.component';
import { NurSitesComponent } from './nur-sites/nur-sites.component';


// const routes: Routes = [];

// @NgModule({
//   imports: [RouterModule.forChild(routes)],
//   exports: [RouterModule]
// })
// export class NurRoutingModule {


//  }

 export const nurRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'dashboard',
        component: NurViewsComponent
      },
      {
        path: 'chatbot',
        component: ChatbotComponent
      },
      {
        path: 'sites',
        component: NurSitesComponent
      }


    ]
  }
];
