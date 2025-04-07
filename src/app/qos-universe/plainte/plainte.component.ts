import { ChangeDetectorRef, Component, ElementRef, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { PlainteService } from '../qos-service/plainte.service';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { Router } from '@angular/router';
import { QuestionService } from 'src/app/NUR/nurServices/chatbot-service';

@Component({
  selector: 'app-plainte',
  templateUrl: './plainte.component.html',
  styleUrls: ['./plainte.component.scss'],
})
export class PlainteComponent implements OnInit {
   
  selectedView: 'all' | 'me' = 'me';

  plaintes: any;
  plaintesTotale: number = 0;
  
  currentUser: any;
  isLoading = false;


  constructor(private plainteService: PlainteService, private authService: AuthenticationService, private router: Router,private questionService:QuestionService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.getCurrentUser();
    //  this.getPlaintes();
    this.getPlaintesByUser()
  }
  
  getCurrentUser() {
    this.currentUser = this.authService.getUser();
    console.log('user', this.currentUser);
  }
  loadPlaintes() {
    this.isLoading = true;
  
    const callback = (res: any) => {
      this.plaintes = res.data;
      this.plaintesTotale = this.plaintes.length;
      this.isLoading = false;
    };
  
    if (this.selectedView === 'all') {
      this.plainteService.getAll().subscribe(callback, () => this.isLoading = false);
    } else {
      this.plainteService.getPlainteByUser(this.currentUser.email).subscribe(callback, () => this.isLoading = false);
    }
  }
  getStatusStyle(statut: string): string {
    switch ((statut || '').toLowerCase()) {
      case 'NON PRISE EN CHARGE':
        return 'bg-blue-100 text-blue-600';
      case 'EN COURS':
        return 'bg-yellow-100 text-yellow-700';
      case 'FERME':
        return 'bg-green-100 text-green-700';
      case 'TRANSFERE':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-gray-200 text-gray-600';
    }
   
  }
  

  getPlaintes() {
    this.plainteService.getAll().subscribe(
      (res: any) => {
        this.plaintes = res.data;
        console.log('toutes plaintes', this.plaintes);
        this.plaintesTotale = res.length;
      },
      (error: any) => {
        console.error(error);
      }
    );
  }
  getPlaintesByUser() {
    this.plainteService.getAllPlainteByUser(this.currentUser.email,0,20).subscribe(
      (res: any) => {
        this.plaintes =res.data.content;
        console.log('plaintes', this.plaintes);
        this.plaintesTotale = res.length;
      },
      (error: any) => {
        console.error(error);
      }
    );
  }

  goToPlainteDetails(plainteId: string): void {
    this.router.navigate(["qosUniverse/plainte", plainteId]);
  }

 
 
}
function Output(): (target: PlainteComponent, propertyKey: "close") => void {
  throw new Error('Function not implemented.');
}

