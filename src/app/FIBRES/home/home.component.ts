import { Component, OnInit } from '@angular/core';

export interface Kpi{
  title:string,
  value:number,
  color:string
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
    value:923
  },
  {
    color:"bg-blue-400",
    title:"EQL déployés",
    value:923
  },
  {
    color:"bg-indigo-400",
    title:"Plaques en retard",
    value:5
  },
  {
    color:"bg-slate-400",
    title:"Plaques non déployés",
    value:16
  }]
  constructor() { }

  ngOnInit() {}

  

}
