import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-pa',
  templateUrl: './add-pa.component.html',
  styleUrls: ['./add-pa.component.scss'],
})
export class AddPaComponent  implements OnInit {

  constructor(private router:Router) { }

  ngOnInit() {}

  goBack() {
     this.router.navigateByUrl(`/pa`);
  }

  operations: string[] = [
    "Maintenance THIAROYE",
    "Sécurisation site",
    "Optimisation processus",
    "Amélioration continue",
    "Audit qualité"
  ];
  
  taches: string[] = [
    "Vérification systèmes",
    "Installation caméras",
    "Organisation sessions",
    "Préparation documentation",
    "Contrôle équipements"
  ];


}
