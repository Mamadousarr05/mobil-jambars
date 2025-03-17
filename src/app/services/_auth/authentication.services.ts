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

  constructor(
    http: HttpClient,
    private tokenService: TokenService,
    private router: Router,
   
  ) {
    super(http, 'auth/login');
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.loggedIn.next(false);
    // console.log('logout');

    this.router.navigate(['/login']);
  }
 
  setUser(user: any) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getUser() {
    const user = localStorage.getItem('user');
    if (user != null) {
      return JSON.parse(user);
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
    // console.log(loginData);
    
    this.create(loginData).subscribe({
      next: (res: any) => {
        // console.log('test message',res.error);
        // if (res.error) {
        //   console.log('test message TEST',res);
        // }
        this.tokenService.token = res.data.access_token as string;
        this.setUser(res.data.user);
        this.loggedIn.next(true);

         this.router.navigate(['/site']);
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }
}
