import { Pipe, PipeTransform } from '@angular/core';

// Pipe personnalisé (chapitre 4, slide 30) : transforme le statut technique en libellé lisible
// Utilisation : {{ rdv.statut | statutRdv }}   PLANIFIE -> "Planifié"
@Pipe({
  name: 'statutRdv',
  standalone: true
})
export class StatutRdvPipe implements PipeTransform {
  transform(value: string | undefined): string {
    if (value === 'PLANIFIE') {
      return 'Planifié';
    }
    if (value === 'TERMINE') {
      return 'Terminé';
    }
    if (value === 'ANNULE') {
      return 'Annulé';
    }
    return '';
  }
}
