import { Pipe, PipeTransform } from '@angular/core';

// Pipe personnalisé : affiche "NOM Prénom" pour un patient ou un médecin
// Utilisation : {{ medecin | nomComplet }}  ->  "BEN SALAH Karim"
@Pipe({
  name: 'nomComplet',
  standalone: true
})
export class NomCompletPipe implements PipeTransform {
  transform(personne: { nom: string; prenom: string } | undefined): string {
    if (!personne) {
      return '';
    }
    return personne.nom.toUpperCase() + ' ' + personne.prenom;
  }
}
