import { Injectable } from '@angular/core';
import {BehaviorSubject} from "rxjs/internal/BehaviorSubject";
import {Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class NavbarService {

  constructor() { }
  private currentAppSubject: BehaviorSubject<string> = new BehaviorSubject<string>('');
  public currentApp$: Observable<string> = this.currentAppSubject.asObservable();

  setApp(appName: string) {
    this.currentAppSubject.next(appName); // Change l'application courante
  }

  getApp(): string {
    return this.currentAppSubject.getValue(); // Récupère l'application courante
  }
}
