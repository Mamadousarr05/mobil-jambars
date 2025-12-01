import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { hasPrestataireAccess } from 'src/app/FIBRES/prestataire/prestataire';
import { AuthenticationService } from '../_auth/authentication.services';

export const prestataireGuard: CanActivateFn = () => {
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  const userEmail = authService.user?.email;
  const isPrestataire = hasPrestataireAccess(userEmail);

  if (isPrestataire) {
    // Redirection forcée vers le Dashboard
    router.navigate(['/fibres/home']);
    return false; // Bloque l'accès à la route
  }

  return true; // Tous les autres utilisateurs ont accès
};
