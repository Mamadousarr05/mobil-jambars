import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { PlainteComponent } from './plainte/plainte.component';
import { qosRoutes } from './qos-universe-routing.module';
import { RouterModule } from '@angular/router';
import { qosUniverseService } from './qos-service/qos-universe.service';
import { PlainteService } from './qos-service/plainte.service';
import { ChatComponent } from '../chat/chat.component';



@NgModule({
  declarations: [
    PlainteComponent,
    ChatComponent
  ],
  imports: [
     CommonModule,
        FormsModule,
        IonicModule,

        RouterModule.forChild(qosRoutes) ,
       
        ReactiveFormsModule
   
  ],
  providers:[qosUniverseService,PlainteService]
})
export class QosUniverseModule { }
