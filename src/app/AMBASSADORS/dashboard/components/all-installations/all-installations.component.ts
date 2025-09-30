import { Component, Input, OnInit } from '@angular/core';
import { Installation5G } from '../../models/installation5g.model';
import { Ambassadeur } from '../../models/ambassadeur.model';

@Component({
  selector: 'app-all-installations',
  template: `
    <div class="installations-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Toutes les Installations</mat-card-title>
          <mat-card-subtitle>{{ installations.length }} installations au total</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p>Composant en cours de développement...</p>
          <p>Nombre d'installations: {{ installations.length }}</p>
          <p>Nombre d'ambassadeurs: {{ ambassadors.length }}</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .installations-container {
      padding: 20px;
    }
  `]
})
export class AllInstallationsComponent implements OnInit {
  @Input() installations: Installation5G[] = [];
  @Input() ambassadors: Ambassadeur[] = [];

  constructor() { }

  ngOnInit(): void {
  }
}