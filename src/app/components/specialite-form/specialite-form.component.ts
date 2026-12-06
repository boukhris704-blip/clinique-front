import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Specialite } from '../../model/specialite';
import { SpecialiteService } from '../../service/specialite.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';

// Formulaire réactif (chapitre 5, slides 5, 8 et 18) : sert à l'ajout ET à la modification
@Component({
  selector: 'app-specialite-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MessageComponent],
  templateUrl: './specialite-form.component.html',
  styleUrl: './specialite-form.component.css'
})
export class SpecialiteFormComponent implements OnInit {
  // Fenêtre modale, comme l'exemple du prof (UserForm) : communication parent / enfant (chapitre 4)
  //  - @Input  id         : reçu de la liste (null = ajout, sinon modification)
  //  - @Output enregistre : prévient la liste que l'enregistrement a réussi
  //  - @Output annule     : prévient la liste qu'on ferme la fenêtre
  @Input() id: number | null = null;
  @Output() enregistre = new EventEmitter<void>();
  @Output() annule = new EventEmitter<void>();

  specialiteForm: FormGroup;
  specialiteId: number | null = null;   // null = création, sinon modification
  erreur = '';
  introuvable = false;
  enCours = false;

  constructor(
    private fb: FormBuilder,
    private specialiteService: SpecialiteService
  ) {
    // Mêmes règles que l'entité Java : @NotBlank, @Size(max = 100), @Size(max = 255)
    this.specialiteForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', Validators.maxLength(255)]
    });
  }

  ngOnInit(): void {
    this.specialiteId = this.id;

    if (this.specialiteId) {
      this.specialiteService.getById(this.specialiteId).subscribe({
        next: (s) => this.specialiteForm.patchValue(s),
        error: (err) => {
          this.erreur = lireErreur(err);     // 404 : la spécialité n'existe pas
          this.introuvable = true;
        }
      });
    }
  }

  // true si le champ est invalide et que l'utilisateur l'a déjà touché
  champInvalide(nom: string): boolean {
    const champ = this.specialiteForm.get(nom);
    return champ !== null && champ.invalid && champ.touched;
  }

  saveSpecialite(): void {
    this.enCours = true;
    this.erreur = '';
    const data: Specialite = this.specialiteForm.value;

    const requete = this.specialiteId
      ? this.specialiteService.update(this.specialiteId, data)   // mode modification
      : this.specialiteService.add(data);                        // mode création

    requete.subscribe({
      next: () => this.enregistre.emit(),
      error: (err) => {
        this.erreur = lireErreur(err);   // ex. 409 : nom déjà utilisé
        this.enCours = false;            // on réactive le bouton pour corriger
      }
    });
  }
}
