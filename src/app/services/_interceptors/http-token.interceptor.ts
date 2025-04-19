import { catchError, delay, retryWhen, take, timeout } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TokenService } from '../_token/token.service';
import { AuthenticationService } from '../_auth/authentication.services';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError, TimeoutError } from 'rxjs';

export const HttpTokenInterceptor: HttpInterceptorFn = (req, next) => {
  // console.log('request',req);
  
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const authService = inject(AuthenticationService);
  const authToken = tokenService.token;
  const customTimeout = 60000; 
  
  if (!req.url.includes('login')) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`
      }
     
      
    });
    

    return next(authReq).pipe(
      timeout(customTimeout),
      retryWhen(errors =>
        errors.pipe(
          delay(1000), // Délai plus court entre les essais
          take(1) // Limitation à un seul réessai
        )
      ),
      catchError((err: any) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status === 401) {
            authService.logout();
          } else {
            console.error('HTTP error:', err);
          }
        } else if (err instanceof TimeoutError) {
          console.error(`Request timed out after ${customTimeout}ms`, err);
        } else {
          console.error('An unexpected error occurred:', err);
        }
        return throwError(() => err);
      })
    );
  } else {
    return next(req).pipe(
      timeout(customTimeout),
      catchError((err: any) => {
        if (err instanceof HttpErrorResponse) {
          console.error('HTTP error on login page:', err);
        } else if (err instanceof TimeoutError) {
          console.error(`Request timed out after ${customTimeout}ms on login page`, err);
        } else {
          console.error('An unexpected error occurred on login page:', err);
        }
        return throwError(() => err);
      })
    );
  }
};
