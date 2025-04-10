import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-card-infos',
  templateUrl: './card-infos.component.html',
  styleUrls: ['./card-infos.component.scss'],
})
export class CardInfosComponent  implements OnInit, OnChanges {
  @Input() color:string = ""
  @Input() title:string  = ""
  @Input() value:number = 0
  constructor() { }

  ngOnInit() {
    console.log(this.value)
  }
  ngOnChanges(changes: SimpleChanges): void {
    console.log(changes)
  }

}
