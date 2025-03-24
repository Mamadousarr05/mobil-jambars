import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-fibredatatable',
  templateUrl: './fibredatatable.component.html',
  styleUrls: ['./fibredatatable.component.scss'],
})
export class FibredatatableComponent  implements OnInit {

  constructor() { }

  ngOnInit() {}

  activeTab = 'plaqueadeployee';

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  

}
