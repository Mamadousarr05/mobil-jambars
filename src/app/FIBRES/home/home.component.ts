import { Component, OnInit } from '@angular/core';

export interface Kpi{
  title:string,
  value:number,
  color:string
  scope:string
}
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent  implements OnInit {

  kpis:Kpi[] = [{
    color:"bg-amber-400",
    title:"Plaques déployées",
    value:923,
    scope:"Total Plaques Déployées"
  },
  {
    color:"bg-blue-400",
    title:"EQL déployés",
    value:739809,
    scope:"EQL Total"
  },
  {
    color:"bg-indigo-400",
    title:"Plaques en retard",
    value:5,
    scope:"Total Plaques En Retard"
  },
  {
    color:"bg-slate-400",
    title:"Plaques non déployés",
    value:16,
    scope:"Total Plaques Non Déployés"
  },

  {
    color:"bg-pink-400",
    title:"Plaques en cours de design",
    value:10,
    scope:"Total Plaques En Design"
  },

  {
    color:"bg-red-400",
    title:"Plaques en cours de travaux",
    value:6,
    scope:"Total Plaques En Travaux"
  },

  {
    color:"bg-yellow-400",
    title:"Plaques en cours de recette",
    value:0,
    scope:"Total Plaques En Recette"
  },

  {
    color:"bg-cyan-400",
    title:"NRO sans constitution",
    value:45,
    scope:"Constitutions Fictives"
  },

]
  constructor() { }

  ngOnInit() {}

  activeTab = 'plaqueadeployee'; // Onglet actif par défaut

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  

}
