import { Component, Input, OnInit } from '@angular/core';
import { Installation5G } from '../../models/installation5g.model';
import { Ambassadeur } from '../../models/ambassadeur.model';

@Component({
  selector: 'app-technician-ranking',
  template: `
    <div class="ranking-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Classement des Techniciens</mat-card-title>
          <mat-card-subtitle>Performance basée sur les installations éligibles</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p>Composant en cours de développement...</p>
          <p>Installations éligibles: {{ eligibleInstallations }}</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .ranking-container {
      padding: 20px;
    }
  `]
})
export class TechnicianRankingComponent implements OnInit {
  @Input() installations: Installation5G[] = [];
  @Input() ambassadors: Ambassadeur[] = [];

  get eligibleInstallations(): number {
    return this.installations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    ).length;
  }

  constructor() { }

  ngOnInit(): void {
  }
}