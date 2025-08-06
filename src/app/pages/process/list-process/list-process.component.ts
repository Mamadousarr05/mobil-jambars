import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-list-process',
  templateUrl: './list-process.component.html',
  styleUrls: ['./list-process.component.scss'],
})
export class ListProcessComponent  implements OnInit {

  constructor() { }

  ngOnInit() {}

  // Dans votre composant Angular
activeProcessId: number | null = null;

toggleDetails(processId: number): void {
  this.activeProcessId = this.activeProcessId === processId ? null : processId;
}

}
