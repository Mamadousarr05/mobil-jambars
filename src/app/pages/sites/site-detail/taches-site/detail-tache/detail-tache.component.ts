import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TacheService } from 'src/app/services/tache.service';

@Component({
  selector: 'app-detail-tache',
  templateUrl: './detail-tache.component.html',
  styleUrls: ['./detail-tache.component.scss'],
})
export class DetailTacheComponent  implements OnInit {

  tache: any;
  siteId: string | null = null;

  constructor(private tacheService: TacheService, private route: ActivatedRoute) {}

  ngOnInit() {
    const tacheId = this.route.snapshot.paramMap.get('id');
    this.siteId = this.route.snapshot.paramMap.get('siteId');
    if (tacheId) {
      this.fetchTache(tacheId);
    }
  }

  fetchTache(id: string) {
    this.tacheService.getOne(id).subscribe((response: any) => {
      this.tache = response.data;
    });
  }
}