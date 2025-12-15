import { Component, OnInit, Renderer2 } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthenticationService } from '../services/_auth/authentication.services';
import { User } from '../_models/user';
import {NavbarService} from "../services/navbar.service";
@Component({
  selector: 'app-navbar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.scss'],
})
export class NavbarComponent implements OnInit {
  showMenu = false;
 isDarkMode = false;
 currentUser!:User;
  currentApp: string = '';
  constructor(private authService: AuthenticationService, private router: Router,private renderer: Renderer2,private navBarService:NavbarService) {
    this.loadTheme();
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.showMenu = this.authService.isUserLoggedIn() && event.url !== '/login';
      }
    });
  }

  ngOnInit() {
    this.getCurrentUser();
    this.navBarService.currentApp$.subscribe((app) => {
      this.currentApp = app;
    });
  }
  logout() {
    this.authService.logout();
  }
  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    this.updateTheme();
    this.saveTheme();
  }
  closeMenu() {
    document.querySelector('ion-menu')?.close();
  }
  loadTheme() {
    const storedTheme = localStorage.getItem('isDarkMode');
    if (storedTheme) {
      this.isDarkMode = JSON.parse(storedTheme);
    }
    this.updateTheme();
  }

  saveTheme() {
    localStorage.setItem('isDarkMode', JSON.stringify(this.isDarkMode));
  }

  updateTheme() {
    if (this.isDarkMode) {
      this.renderer.addClass(document.body, 'dark-theme');
      this.renderer.removeClass(document.body, 'light-theme');
    } else {
      this.renderer.addClass(document.body, 'light-theme');
      this.renderer.removeClass(document.body, 'dark-theme');
    }
  }
    getCurrentUser(): void {
    this.currentUser = this.authService.getUser();
  }
 
  debugUserInfo(): void {
   /*  console.log('Current User:', this.currentUser);
    console.log('isFibrePrestataire:', this.isFibrePrestataire()); */
  }
  
  isFibrePrestataire(): boolean {
    const result = this.authService.isFibrePrestataire();
  //  console.log('Vérification rôle prestataire:', result);
    return result;
  }

}
