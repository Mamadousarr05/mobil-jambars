// http-token.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, timeout } from 'rxjs/operators';
import { throwError, TimeoutError } from 'rxjs';
import { TokenService } from '../_token/token.service';
import { AuthenticationService } from '../_auth/authentication.services';

// Évite les boucles de redirection multiples
let isNavigatingToLogin = false;

export const HttpTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const authService = inject(AuthenticationService);

  const token = tokenService.token || null;

  // Endpoints d'auth à exclure (pas d'Authorization + pas de redirection auto sur 401)
  const isAuthEndpoint = /\/auth\/(login|refresh)(\?.*)?$/i.test(req.url) || /\/login(\?.*)?$/i.test(req.url);

  // Optionnel : exclure aussi les assets statiques
  const isStatic = /\/assets\/|\.json($|\?)/i.test(req.url);

  // Ajoute Authorization UNIQUEMENT si on n'est pas sur un endpoint d'auth ET si token présent
  const authReq = (!isAuthEndpoint && token)
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    // Ajuste si tu veux imposer un délai maxi aux requêtes HTTP
    // timeout(15000),

    catchError((err: unknown) => {
      // Réseau coupé / CORS / DNS
      if (err instanceof HttpErrorResponse && err.status === 0) {
        return throwError(() => err);
      }

      if (err instanceof TimeoutError) {
        // Tu peux logger/monitorer un timeout ici
        return throwError(() => err);
      }

      if (err instanceof HttpErrorResponse) {
        // 401 = non autorisé
        if (err.status === 401) {
          // Sur /auth/login ou /auth/refresh : on NE redirige PAS (laisse le composant gérer le message)
          if (isAuthEndpoint) {
            return throwError(() => err);
          }

          // Sur les autres endpoints : session expirée → logout + redirection (une seule fois)
          try { authService.logout(); } catch {}
          if (!isNavigatingToLogin && !isStatic) {
            isNavigatingToLogin = true;
            router.navigate(['/login']).finally(() => (isNavigatingToLogin = false));
          }
        }

        // Autres codes : remonter proprement
        return throwError(() => err);
      }

      // Cas inattendu
      return throwError(() => err);
    })
  );
};
