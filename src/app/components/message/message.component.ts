import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

// Composant ENFANT réutilisable qui affiche un message de succès ou d'erreur.
//  - @Input  texte / type  : le parent lui transmet le message à afficher
//  - @Output fermer        : l'enfant prévient le parent que le message doit disparaître
@Component({
  selector: 'app-message',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './message.component.html',
  styleUrl: './message.component.css'
})
export class MessageComponent implements OnChanges, OnDestroy {
  @Input() texte = '';
  @Input() type = 'succes';           // 'succes' ou 'erreur'
  @Output() fermer = new EventEmitter<void>();

  private minuteur: any = null;

  // ngOnChanges : appelé à chaque fois que le parent change le @Input texte.
  // Un message de succès disparaît tout seul après 4 secondes ; une erreur reste jusqu'au clic.
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['texte']) {
      this.arreterMinuteur();
      if (this.texte && this.type === 'succes') {
        this.minuteur = setTimeout(() => this.fermer.emit(), 4000);
      }
    }
  }

  // ngOnDestroy : si on change de page avant la fin des 4 secondes, on annule le minuteur
  // (sinon il s'exécuterait sur un composant détruit : fuite mémoire)
  ngOnDestroy(): void {
    this.arreterMinuteur();
  }

  onFermer(): void {
    this.arreterMinuteur();
    this.fermer.emit();
  }

  private arreterMinuteur(): void {
    if (this.minuteur) {
      clearTimeout(this.minuteur);
      this.minuteur = null;
    }
  }
}
