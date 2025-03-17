import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { Ticket } from 'src/app/_models/tache';
import { TacheService } from 'src/app/services/tache.service';

@Component({
  selector: 'app-taches-site',
  templateUrl: './taches-site.component.html',
  styleUrls: ['./taches-site.component.scss'],
})
export class TachesSiteComponent  implements OnInit {
  taches: any[] = [];
  siteId: string | null = null;

  constructor(private tacheService: TacheService, private route: ActivatedRoute,private router: Router) {}

  ngOnInit() {
    this.siteId = this.route.snapshot.paramMap.get('siteId');
    if (this.siteId) {
      this.fetchTaches(this.siteId);
    }
  }

  fetchTaches(siteId: string) {
    this.tacheService.getAll().subscribe((response: any) => {
      this.taches = response.data.filter((tache: any) => tache.site && tache.site.idSite === siteId);
      console.log( 'les taches',this.taches);
      
    });
  }

  goToTaskDetail(id: number) {
    this.router.navigate(['/tache-detail', id]);
  }
}
