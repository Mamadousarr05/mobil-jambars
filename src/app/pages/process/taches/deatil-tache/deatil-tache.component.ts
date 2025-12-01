import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Process } from 'src/app/_models/process';
import { ProcessService } from 'src/app/services/process.service';

@Component({
  selector: 'app-deatil-tache',
  templateUrl: './deatil-tache.component.html',
  styleUrls: ['./deatil-tache.component.scss'],
})
export class DeatilTacheComponent  implements OnInit {

  tacheOuverte: number | null = null;
  
  toggleTache(index: number): void {
    if (this.tacheOuverte === index) {
      this.tacheOuverte = null;
    } else {
      this.tacheOuverte = index;
      
    }
  }

  public currentProcess: Process = {} as Process;

  constructor( private router:Router, private operationService:ProcessService, private activatedRoute: ActivatedRoute,) { }

  ngOnInit() {

     const id = this.activatedRoute.snapshot.params['id'];

      this.operationService.getOneProcess(id).subscribe((data: any) => {
        this.currentProcess = data.data;
        console.log('Processus récupéré :', this.currentProcess);
      }, err => {
        console.error('Erreur lors de la récupération du process', err);
      });


  }


  goBack() {
     this.router.navigateByUrl(`/process`);
  }

}
