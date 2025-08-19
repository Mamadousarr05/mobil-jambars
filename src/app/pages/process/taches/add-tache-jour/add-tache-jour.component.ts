import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Process } from 'src/app/_models/process';
import { ProcessService } from 'src/app/services/process.service';

@Component({
  selector: 'app-add-tache-jour',
  templateUrl: './add-tache-jour.component.html',
  styleUrls: ['./add-tache-jour.component.scss'],
})
export class AddTacheJourComponent  implements OnInit {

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


    isOk: boolean = false;
    isNok: boolean = false;
    showCommentModal: boolean = false;
    comment: string = '';

    onStatusChange(status: string) {
      if (status === 'OK') {
        this.isNok = false;
      } else if (status === 'NOK') {
        this.isOk = false;
      }
    }

    openCommentModal() {
      this.showCommentModal = true;
    }

    closeCommentModal() {
      this.showCommentModal = false;
    }

}
