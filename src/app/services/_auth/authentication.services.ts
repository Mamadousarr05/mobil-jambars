import { Injectable } from '@angular/core';
import { ResApiService } from '../rest-api.service';
import { HttpClient } from '@angular/common/http';
import { TokenService } from '../_token/token.service';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';
import { Router } from '@angular/router';


@Injectable({
  providedIn: 'root',
  
})
export class AuthenticationService extends ResApiService<{
  login: string;
  password: string;
}> {
  private loggedIn = new BehaviorSubject<boolean>(true);
user:any
  constructor(
    http: HttpClient,
    private tokenService: TokenService,
    private router: Router,
   
  ) {
    super(http, 'login');
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      this.user = JSON.parse(storedUser);
    }
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.loggedIn.next(false);
    // console.log('logout');

    this.router.navigate(['/login']);
  }
 
  setUser(userData: any): void {
    this.user = userData;
    localStorage.setItem('user', JSON.stringify(userData));
  }
  getUser(): any {
    if (this.user) {
      return this.user.user_info ?? null;
    }
  
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      this.user = parsedUser;
      return parsedUser.user_info ?? null;
    }
  
    return null;
  }
  
  userHasRole(role: string): boolean {
    const user = this.getUser();
    if (user !== null) {
      return user.roles.some((r: string) => r === role);
    }
    return false;
  }

  isUserLoggedIn(): boolean {
    const token: string = this.tokenService.token;

    let login = true;

    if (token == undefined) {
      // return false;
      login = false;
    }

    return login;
  }

  get isLoggedIn() {
    return this.loggedIn.asObservable();
  }

  login(loginData: any) {
  this.create(loginData).subscribe({
    next: (res: any) => {
      this.tokenService.token = res.data.access_token as string;
      this.setUser(res.data);
      this.loggedIn.next(true);
      window.location.reload(); 
    
      this.router.navigate(['/site']);
    },
    error: (err: any) => {
      console.log(err);
    },
  });
}

isFibrePrestataire(): boolean {
  try {
    let token = this.tokenService.token;
    if (!token) {
      token = localStorage.getItem('token') || '';
    }
    
    if (!token) return false;
    
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    /* 
    console.log('Token décodé:', decoded);
    console.log('Rôles fibre:', decoded?.resource_access?.fibre?.roles); */
    
    return decoded?.resource_access?.fibre?.roles?.includes('ROLE_FIBRE_PRESTATAIRE') || false;
    
  } catch (error) {
    console.error('Erreur de vérification du rôle:', error);
    return false;
  }
}

}
