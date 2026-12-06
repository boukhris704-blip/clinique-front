import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Medicament } from '../../model/medicament';
import { MedicamentService } from '../../service/medicament.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';

@Component({
  selector: 'app-medicament-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MessageComponent],
  templateUrl: './medicament-form.component.html',
  styleUrl: './medicament-form.component.css'
})
export class MedicamentFormComponent implements OnInit {
  // Fenêtre modale, comme l'exemple du prof (UserForm) : communication parent / enfant (chapitre 4)
  //  - @Input  id         : reçu de la liste (null = ajout, sinon modification)
  //  - @Output enregistre : prévient la liste que l'enregistrement a réussi
  //  - @Output annule     : prévient la liste qu'on ferme la fenêtre
  @Input() id: number | null = null;
  @Output() enregistre = new EventEmitter<void>();
  @Output() annule = new EventEmitter<void>();

  medicamentForm: FormGroup;
  medicamentId: number | null = null;
  erreur = '';
  introuvable = false;
  enCours = false;

  constructor(
    private fb: FormBuilder,
    private medicamentService: MedicamentService
  ) {
    // Mêmes règles que l'entité Java Medicament (@NotBlank, @Size(max = 50), @Size(max = 255))
    this.medicamentForm = this.fb.group({
      nom: ['', Validators.required],
      dosage: ['', Validators.maxLength(50)],
      description: ['', Validators.maxLength(255)]
    });
  }

  ngOnInit(): void {
    this.medicamentId = this.id;

    if (this.medicamentId) {
      this.medicamentService.getById(this.medicamentId).subscribe({
        next: (m) => this.medicamentForm.patchValue(m),
        error: (err) => {
          this.erreur = lireErreur(err);
          this.introuvable = true;
        }
      });
    }
  }

  champInvalide(nom: string): boolean {
    const champ = this.medicamentForm.get(nom);
    return champ !== null && champ.invalid && champ.touched;
  }

  saveMedicament(): void {
    this.enCours = true;
    this.erreur = '';
    const data: Medicament = this.medicamentForm.value;

    const requete = this.medicamentId
      ? this.medicamentService.update(this.medicamentId, data)
      : this.medicamentService.add(data);

    requete.subscribe({
      next: () => this.enregistre.emit(),
      error: (err) => {
        this.erreur = lireErreur(err);   // ex. 409 : nom déjà utilisé
        this.enCours = false;
      }
    });
  }
}
