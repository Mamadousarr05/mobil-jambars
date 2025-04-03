import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { PlainteComponent } from './plainte/plainte.component';
import { qosRoutes } from './qos-universe-routing.module';
import { RouterModule } from '@angular/router';
import { qosUniverseService } from './qos-service/qos-universe.service';
import { PlainteService } from './qos-service/plainte.service';
import { ChatModule } from '../shared/chat/chat.module';



@NgModule({
  declarations: [
    PlainteComponent,
    
  ],
  imports: [
     CommonModule,
        FormsModule,
        IonicModule.forRoot(),
        ChatModule,

        RouterModule.forChild(qosRoutes) ,
       
        ReactiveFormsModule
   
  ],
  providers:[qosUniverseService,PlainteService]
})
export class QosUniverseModule { }
