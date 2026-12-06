import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Patient } from '../../model/patient';
import { PatientService } from '../../service/patient.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MessageComponent],
  templateUrl: './patient-form.component.html',
  styleUrl: './patient-form.component.css'
})
export class PatientFormComponent implements OnInit {
  // Fenêtre modale, comme l'exemple du prof (UserForm) : communication parent / enfant (chapitre 4)
  //  - @Input  id         : reçu de la liste (null = ajout, sinon modification)
  //  - @Output enregistre : prévient la liste que l'enregistrement a réussi
  //  - @Output annule     : prévient la liste qu'on ferme la fenêtre
  @Input() id: number | null = null;
  @Output() enregistre = new EventEmitter<void>();
  @Output() annule = new EventEmitter<void>();

  patientForm: FormGroup;
  patientId: number | null = null;
  erreur = '';
  introuvable = false;
  enCours = false;

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService
  ) {
    // Mêmes règles que l'entité Java Patient (@NotBlank, @Email, @Pattern, @NotNull)
    this.patientForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.pattern('^[0-9+ ]{8,15}$')],
      dateNaissance: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.patientId = this.id;

    if (this.patientId) {
      this.patientService.getById(this.patientId).subscribe({
        next: (p) => this.patientForm.patchValue(p),
        error: (err) => {
          this.erreur = lireErreur(err);
          this.introuvable = true;
        }
      });
    }
  }

  champInvalide(nom: string): boolean {
    const champ = this.patientForm.get(nom);
    return champ !== null && champ.invalid && champ.touched;
  }

  savePatient(): void {
    this.enCours = true;
    this.erreur = '';
    const valeurs = this.patientForm.value;
    const data: Patient = {
      ...valeurs,
      telephone: valeurs.telephone ? valeurs.telephone : undefined
    };

    const requete = this.patientId
      ? this.patientService.update(this.patientId, data)
      : this.patientService.add(data);

    requete.subscribe({
      next: () => this.enregistre.emit(),
      error: (err) => {
        this.erreur = lireErreur(err);   // ex. 400 : date de naissance dans le futur, 409 : email déjà utilisé
        this.enCours = false;
      }
    });
  }
}
