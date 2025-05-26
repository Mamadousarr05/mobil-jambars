import { Component, OnInit } from '@angular/core';
import { PlainteService } from '../../qos-service/plainte.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-details-plainte',
  templateUrl: './details-plainte.component.html',
  styleUrls: ['./details-plainte.component.scss'],
})
export class DetailsPlainteComponent  implements OnInit {

  plainte: any;

  constructor(
    private route: ActivatedRoute,
    private plainteService: PlainteService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('idplainte');
    console.log('id',id);
    
    if (id) {
      this.plainteService.getPlainteById(id).subscribe((res:any) => {
        this.plainte = res.data;
        console.log('plainte',this.plainte);
        
      });
    }
  }

  getStatusColor(statut: string): string {
    switch (statut?.toLowerCase()) {
      case 'ferme': return 'bg-green-600';
      case 'en cours': return 'bg-blue-500';
      case 'en attente': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  }
}


