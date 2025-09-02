import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Process } from 'src/app/_models/process';
import { User } from 'src/app/_models/user';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';

@Component({
  selector: 'app-list-process',
  templateUrl: './list-process.component.html',
  styleUrls: ['./list-process.component.scss'],
})
export class ListProcessComponent  implements OnInit {

  operations: Process[] = [];
  users: User[] = [];
  page: number = 0;

  constructor( private operationService:ProcessService, private authService:AuthenticationService, private router:Router) { }

  ngOnInit() {
    this.getProcessByMail();
  }

 
    activeProcessId: number | null = null;

    toggleDetails(processId: number): void {
      this.activeProcessId = this.activeProcessId === processId ? null : processId;
    }

    getProcessByMail(): void {
      const user = this.authService.getUser();
      if (!user || !user.email) {
        console.error('Aucun utilisateur connecté ou email introuvable');
        return;
      }

      const email = user.email; 
      const page = 0;
      const size = 10000;

      this.operationService.getProcessByEmail(email, page, size).subscribe(
        (res: any) => {
          this.operations = res.data.content;
          console.log('Processus récupérés :', this.operations);
        },
        error => {
          console.error('Erreur lors de la récupération des Processus :', error);
        }
      );
    }

    

    


    onViewTask(process: any): void {
    this.router.navigateByUrl(`detail-tache/${process}`);
    }

    onEditTask(process: any): void {
    this.router.navigateByUrl(`taches-operation/${process}`);
    }

    onDeleteProcess(idprocess:number){
  
      this.operationService.deleteressource(idprocess)
      .subscribe((data: any)=>{
        console.log('Processus supprimé avec succès', data);
        this.getProcessByMail(); 
      },
      (err: any) => {
        console.log(err);
      }
     );
    }

     search(term: string) {
      term = term.toLowerCase();
      if (!term) {
        this.page = 0;
        this.operations = [];
        this.getProcessByMail();
        return;
      }
      this.operations = this.operations.filter((operation) =>
        operation.description && operation.description.toLowerCase().includes(term)
      );
      }

      actualiserProcess() {
        this.page = 0;
        this.operations = [];
        this.getProcessByMail();
      }

    
  

  
}



