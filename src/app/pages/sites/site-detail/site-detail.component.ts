import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SiteService } from '../../../services/site.service';
import { Site } from '../../../_models/site';
//  import { GoogleMap } from '@capacitor/google-maps';

 
@Component({
  selector: 'app-site-detail',
  templateUrl: './site-detail.component.html',
  styleUrls: ['./site-detail.component.scss'],
})
export class SiteDetailComponent implements OnInit {
  site: Site | undefined;
  // @ViewChild('map', { static: false }) mapRef!: ElementRef<HTMLElement>;
  // newMap!: GoogleMap;

  constructor(private route: ActivatedRoute,private router:Router, private siteService: SiteService) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.site = navigation.extras.state['site'];
    }
  }

  ngOnInit() {
    if (!this.site) {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.siteService.getOne(id).subscribe({
          next: (response: any) => {
            this.site = response.data;
            // this.loadMap(); 
          },
          error: (error) => {
            console.log(error);
          },
        });
      }
      // this.loadMap(); 
    }
  }
  inspecterSite() {
    if (this.site) {
      this.router.navigate(['/inspection', this.site.idSite]);
    }
  }
  tachesSite() {
    if (this.site) {
      this.router.navigate(['/taches-site', this.site.idSite]);
    }
  }
  candidatsSite() {
    if (this.site) {
      this.router.navigate(['/candidats', this.site.idSite]);
    }
  }
  // async loadMap() {
  //   if (!this.site) return;
  
  //   try {
  //     this.newMap = await GoogleMap.create({
  //       id: 'map',
  //       element: this.mapRef.nativeElement,
  //       apiKey: 'AIzaSyAOVYRIgupAurZup5y1PRh8Ismb1A3lLao', // Remplacez par votre clé d'API
  //       config: {
  //         center: {
  //           lat: this.site.latitude,
  //           lng: this.site.longitude,
  //         },
  //         zoom: 15,
  //       },
  //     });
  
  //     await this.newMap.addMarker({
  //       coordinate: {
  //         lat: this.site.latitude,
  //         lng: this.site.longitude,
  //       },
  //     });
  //   } catch (error) {
  //     console.error('Erreur lors du chargement de la carte :', error);
  //   }
  // }
  
  goBack() {
    // this.location.back();
    // // Ici, vous pouvez ajouter du code pour mettre à jour la page de retour
    // this.updateReturnPage();
    this.router.navigate(['/site'])
  }
}

