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
 
  dashboardStats: { statut: string; count: number; color: string; scope: string; title: string }[] = [];

statutLabels = [
  { statut: 'FERME', color: 'bg-green-500', title: 'Plaintes fermées' },
  { statut: 'EN COURS', color: 'bg-yellow-500', title: 'Plaintes en cours' },
  { statut: 'NON QUALIFIE', color: 'bg-blue-500', title: 'Plaintes Non qualifiées' },
  { statut: 'TRAITE', color: 'bg-purple-500', title: 'Plaintes traitées' },
  { statut: 'EN ATTENTE', color: 'bg-gray-500', title: 'Plaintes en attente' },
  // { statut: 'NON PRISE EN CHARGE', color: 'bg-red-500', title: 'Non prises en charge' }
];
  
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
    this.getStatistiques()
    // this.getCounPlaintetUser()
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
 
 loadPlaintes(event?: any, reset: boolean = false) {
  if (this.isFetching || (!reset && this.page >= this.totalPages)) return;
  this.isFetching = true;
  this.isLoading = true;

  // Si on reset (par exemple après le chatbot), on revient à la page 0
  if (reset) {
    this.page = 0;
    this.plaintes = [];
  }

  this.plainteService.getAllPlainteByUser(this.currentUser.email, this.page, this.pageSize).subscribe(
    (res: any) => {
      if (res?.data?.content) {
        const existingIds = new Set(this.plaintes.map(p => p.id));
        const newPlaintes = res.data.content.filter((p: any) => !existingIds.has(p.id));
        this.plaintes.push(...newPlaintes);

        this.totalPages = res.data.totalPages;
        this.plaintesTotale = res.data.totalElements;
      }

      this.isLoading = false;
      this.isFetching = false;
      if (event) event.target.complete();
    },
    () => {
      this.isFetching = false;
      this.isLoading = false;
    }
  );
}

 
  onIonInfinite(event: any) {
    this.page++;
    this.loadPlaintes(event);
  }
 
  goToPlainteDetails(idplainte: string) {
  this.router.navigate(['qos-universe/plainte-details', idplainte], {
    state: { fromList: true }
  });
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
    return index % 2 === 0 ? 'bg-blue-100' : 'bg-green-100'; 
}
getStatistiques() {
  this.plainteService.getPlainteStatByUser(this.currentUser.email).subscribe((res: any) => {
    const statsMap: { [key: string]: number } = {};
    res.data.forEach((item: any) => {
      statsMap[item.statut] = item.count;
    });

    this.dashboardStats = this.statutLabels.map(label => ({
      statut: label.statut,
      count: statsMap[label.statut] || 0,
      color: label.color,
      title: label.title,
      scope: label.statut
    }));
  });
}


}
 
function Output(): (target: PlainteComponent, propertyKey: 'close') => void {
  throw new Error('Function not implemented.');
}