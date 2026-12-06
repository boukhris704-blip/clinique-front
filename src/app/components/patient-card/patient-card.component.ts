import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Patient } from '../../model/patient';
import { NomCompletPipe } from '../../pipe/nom-complet.pipe';

// Composant ENFANT : affiche UN patient (même principe que UserComponent du chapitre 4, slides 24 à 26)
//  - @Input  patient   : reçu du parent PatientListComponent
//  - @Output supprimer : émet l'id du patient quand on clique sur "Supprimer" ; c'est le parent qui supprime
//  - @Output modifier  : émet l'id du patient ; le parent ouvre la fenêtre du formulaire
@Component({
  selector: 'app-patient-card',
  standalone: true,
  imports: [CommonModule, RouterLink, NomCompletPipe],
  templateUrl: './patient-card.component.html',
  styleUrl: './patient-card.component.css'
})
export class PatientCardComponent {
  @Input() patient!: Patient;
  @Output() supprimer = new EventEmitter<number>();
  @Output() modifier = new EventEmitter<number>();

  onSupprimer(): void {
    this.supprimer.emit(this.patient.id);
  }

  onModifier(): void {
    this.modifier.emit(this.patient.id);
  }

  estMineur(): boolean {
    return this.patient.age !== undefined && this.patient.age < 18;
  }
}
