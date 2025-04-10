import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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
 
 
  plaintes: any[] = [];
  plaintesTotale: number = 0;
  currentUser: any;
  isLoading = false;
 
  page: number = 0;
  totalPages: number = 1;
  pageSize: number = 20;
  isFetching: boolean = false;
 
  constructor(
    private plainteService: PlainteService,
    private authService: AuthenticationService,
    private router: Router,
    private questionService: QuestionService,
    private cdr: ChangeDetectorRef
  ) {}
 
  ngOnInit() {
    this.getCurrentUser();
  }
 
  getCurrentUser() {
    this.currentUser = this.authService.getUser();
    this.page = 0;
    this.plaintes = [];
  this.loadPlaintes();
  }
 
  getStatusStyle(statut: string): string {
    switch ((statut || '').toLowerCase()) {
      case 'non prise en charge':
        return 'bg-blue-100 text-blue-600';
      case 'en cours':
        return 'bg-yellow-100 text-yellow-700';
      case 'ferme':
        return 'bg-green-100 text-green-700';
      case 'transfere':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-gray-200 text-gray-600';
    }
  }
 
  loadPlaintes(event?: any) {
    if (this.isFetching || this.page >= this.totalPages) return;
    this.isFetching = true;
 
    this.plainteService.getAllPlainteByUser(this.currentUser.email, this.page, this.pageSize).subscribe(
      (res: any) => {
        if (res?.data?.content) {
          this.plaintes.push(...res.data.content);
          this.totalPages = res.data.totalPages;
          this.plaintesTotale = res.data.totalElements;
        }
        this.isFetching = false;
        if (event) {
          event.target.complete();
        }
      },
      () => (this.isFetching = false)
    );
  }
 
  onIonInfinite(event: any) {
    this.page++;
    this.loadPlaintes(event);
  }
 
  goToPlainteDetails(plainteId: string): void {
    this.router.navigate(['qosUniverse/plainte', plainteId]);
  }
 
  search(term: string) {
    term = term.toLowerCase();
    if (!term) {
      this.page = 0;
      this.plaintes = [];
       this.loadPlaintes();
      return;
    }
 
    this.plaintes = this.plaintes.filter(plainte =>
      plainte.plainteNumber.toLowerCase().includes(term) ||
      plainte.objet?.toLowerCase().includes(term)
    );
  }
  getRowStyle(index: number): string {
    return index % 2 === 0 ? 'bg-blue-100' : 'bg-green-100'; // Par exemple, alterner entre bleu clair et vert clair
}
 
 
}
 
function Output(): (target: PlainteComponent, propertyKey: 'close') => void {
  throw new Error('Function not implemented.');
}