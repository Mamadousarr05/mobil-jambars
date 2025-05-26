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
import { DetailsPlainteComponent } from './plainte/details-plainte/details-plainte.component';



@NgModule({
  declarations: [
    PlainteComponent,
    DetailsPlainteComponent
    
    
  ],
  imports: [
     CommonModule,
        FormsModule,
        IonicModule.forRoot(),
        ChatModule,

        RouterModule.forChild(qosRoutes),
       
        ReactiveFormsModule
   
  ],
  providers:[PlainteService]
})
export class QosUniverseModule { }
