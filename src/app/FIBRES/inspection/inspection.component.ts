import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RemonteeType } from 'enabler-sdk-angular/lib/model/event-update-options';


@Component({
  selector: 'app-inspection',
  templateUrl: './inspection.component.html',
  styleUrls: ['./inspection.component.scss'],
})
export class InspectionComponent  implements OnInit {

  TypesRemontee : RemonteeType[] = [
    { label: 'Plainte', requiredFields: ['type', 'subject', 'description', 'location'] },
    { label: 'Remontées DV', requiredFields: ['type', 'subject', 'description', 'location'] },
    { label: 'Fiabilisation', requiredFields: ['type', 'subject', 'description', 'location'] },
  ];

  libelle!: string;
  latitude!: number;
  longitude!: number;
  selectedRemonteeType: RemonteeType = this.TypesRemontee[0];
  location: { latitude: number; longitude: number } | undefined;
  constructor(private route: ActivatedRoute) { }

  ngOnInit(): void {
  this.route.queryParams.subscribe(params => {
    this.libelle = params['lib'];
    this.latitude = +params['lat']; 
    this.longitude = +params['lon'];
    if (!isNaN(this.latitude) && !isNaN(this.longitude)) {
      this.location = { latitude: this.latitude, longitude: this.longitude };
    }
  });
}

}
