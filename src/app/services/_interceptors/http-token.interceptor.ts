import { catchError, tap, timeout } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TokenService } from '../_token/token.service';
import { AuthenticationService } from '../_auth/authentication.services';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError, TimeoutError } from 'rxjs';

export const HttpTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const authService = inject(AuthenticationService);
  const authToken = tokenService.token;

 
  const isLoginRequest = req.url.endsWith('/login') || /\/login(\?.*)?$/.test(req.url);

  const authReq = isLoginRequest || !authToken
    ? req
    : req.clone({ setHeaders: { Authorization: `Bearer ${authToken}` } });

  // console.log(`[Interceptor] ${isLoginRequest ? 'Requête login détectée, pas de token ajouté' : 'Token ajouté'}: ${req.url}`);

  return next(authReq).pipe(
    
  
    catchError((err: any) => {
      console.error(`[Interceptor] Erreur capturée:`, err);

      if (err instanceof HttpErrorResponse) {
        switch (err.status) {
          // case 400: // Bad Request
          //   console.warn(`[Interceptor] Requête invalide (400) pour: ${req.url}`);
          //   break;

          case 401:
            console.warn(`[Interceptor] Session expirée (401), redirection vers login.`);
            authService.logout();
            router.navigate(['/login']);
            break;

          // case 403: // Forbidden
          //   console.warn(`[Interceptor] Accès refusé (403) pour: ${req.url}`);
          //   break;

          // case 504: // Gateway Timeout
          //   console.warn(`[Interceptor] Délai d'attente dépassé (504) pour: ${req.url}`);
          //   break;

          // case 500: // Internal Server Error
          //   console.warn(`[Interceptor] Erreur serveur (500) pour: ${req.url}`);
          //   break;

          // default:
          //   console.warn(`[Interceptor] Erreur inattendue (${err.status}) pour: ${req.url}`);
          //   break;
        }
      } else if (err instanceof TimeoutError) {
        // console.error(`[Interceptor] Délai dépassé pour: ${req.url}`);
      } else {
        console.error(`[Interceptor] Erreur inconnue:`, err);
      }

      return throwError(() => err);
    })
  );
};
