import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { JwtHelperService } from '@auth0/angular-jwt';

@Injectable({
  providedIn: 'root',
})
export class TokenService {
  constructor(private cookieService: CookieService) {}

  set token(token: string) {
    this.cookieService.set('token', token, {
      secure: true,
      sameSite: 'Strict',
      path: '/',
    });
  }

  get token() {
    return this.cookieService.get('token');
  }

  isTokenValid(): boolean {
    const token = this.token;
    if (!token) {
      console.warn('Aucun token trouvé.');
      return false;
    }
    const jwtHelper = new JwtHelperService();
    try {
      return !jwtHelper.isTokenExpired(token);
    } catch (error) {
      console.error('Erreur lors de la validation du token:', error);
      return false;
    }
  }
  

  isTokenNotValid(): boolean {
    return !this.isTokenValid();
  }

  clearToken(): void {
    this.cookieService.delete('token', '/');
  }
}
