import { HttpErrorResponse } from '@angular/common/http';

// Transforme une erreur HTTP en message lisible pour l'utilisateur.
// Le backend (GlobalExceptionHandler) renvoie : { status, error, message, details }
export function lireErreur(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'Le serveur ne répond pas : vérifiez que le backend Spring Boot est démarré sur le port 8082.';
  }
  let message = err.error?.message ? err.error.message : 'Erreur ' + err.status;
  if (err.error?.details) {
    message += ' : ' + err.error.details.join(', ');
  }
  if (err.status === 404) {
    message = 'Ressource introuvable. ' + message;
  }
  return message;
}
