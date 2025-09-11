import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-list-pa',
  templateUrl: './list-pa.component.html',
  styleUrls: ['./list-pa.component.scss'],
})
export class ListPaComponent  implements OnInit {

  constructor(private router:Router) { }

   activePAId: number | null = null;
   paList: any[] = [
    {
      id: 1,
      name: "PA MP Site Dakar",
      comment: "Maintenance des équipements critiques",
      porteur: "Fatou Sylla",
      operation: "Maintenance Site Dakar",
      tache: "Vérification systèmes",
      status: "in-progress",
      creationDate: new Date(2023, 8, 15),
      dueDate: new Date(2023, 10, 20)
    },
    {
      id: 2,
      name: "PA Controle Salle et fermutures des portes",
      comment: "Réparation porte en attente",
      porteur: "Madiou Ba",
      operation: "Maintenance Site Technopole",
      tache: "Controle Salle et fermutures des portes",
      status: "planned",
      creationDate: new Date(2023, 9, 1),
      dueDate: new Date(2023, 11, 5)
    },
    {
      id: 3,
      name: "PA Contrôle fonctionnement des appareils de climatisation",
      comment: "Controle de la climatisation",
      porteur: "Ibrahima Ndiaye",
      operation: "Maintenance Site Technopole",
      tache: " Contrôle fonctionnement des appareils de climatisation",
      status: "completed",
      creationDate: new Date(2023, 7, 10),
      dueDate: new Date(2023, 9, 15)
    },
    {
      id: 4,
      name: "PA Audit qualité",
      comment: "Audit des procédures qualité",
      porteur: "Adama cisse",
      operation: "Amélioration continue",
      tache: "Préparation documentation",
      status: "delayed",
      creationDate: new Date(2023, 8, 20),
      dueDate: new Date(2023, 9, 30)
    }
  ];


  ngOnInit(): void {
    setTimeout(() => {
      const paItems = document.querySelectorAll('.pa-item');
      paItems.forEach((item, index) => {
        (item as HTMLElement).style.animationDelay = `${0.1 * index}s`;
      });
    }, 100);
  }

  toggleDetails(paId: number): void {
    if (this.activePAId === paId) {
      this.activePAId = null;
    } else {
      this.activePAId = paId;
    }
  }


  getStatusText(status: string): string {
    switch(status) {
      case 'planned': return 'Planifié';
      case 'in-progress': return 'En Cours';
      case 'completed': return 'Terminé';
      case 'delayed': return 'Retardé';
      default: return 'Inconnu';
    }
  }

  goBack() {
     this.router.navigateByUrl(`/process`);
  }

  goPa() {
     this.router.navigateByUrl(`/add-pa`);
  }


}
