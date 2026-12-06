import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Medecin } from '../../model/medecin';
import { Specialite } from '../../model/specialite';
import { MedecinService } from '../../service/medecin.service';
import { SpecialiteService } from '../../service/specialite.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';

@Component({
  selector: 'app-medecin-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MessageComponent],
  templateUrl: './medecin-form.component.html',
  styleUrl: './medecin-form.component.css'
})
export class MedecinFormComponent implements OnInit {
  // Fenêtre modale, comme l'exemple du prof (UserForm) : communication parent / enfant (chapitre 4)
  //  - @Input  id         : reçu de la liste (null = ajout, sinon modification)
  //  - @Output enregistre : prévient la liste que l'enregistrement a réussi
  //  - @Output annule     : prévient la liste qu'on ferme la fenêtre
  @Input() id: number | null = null;
  @Output() enregistre = new EventEmitter<void>();
  @Output() annule = new EventEmitter<void>();

  medecinForm: FormGroup;
  specialites: Specialite[] = [];
  medecinId: number | null = null;
  erreur = '';
  introuvable = false;
  enCours = false;

  constructor(
    private fb: FormBuilder,
    private medecinService: MedecinService,
    private specialiteService: SpecialiteService
  ) {
    // Mêmes règles que l'entité Java Medecin (@NotBlank, @Email, @Pattern, @NotNull)
    this.medecinForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.pattern('^[0-9+ ]{8,15}$')],
      specialite: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.medecinId = this.id;

    // 1. on charge les spécialités (pour la liste déroulante)
    this.specialiteService.getAll().subscribe({
      next: (data) => {
        this.specialites = data;
        // 2. en modification, on charge le médecin puis on remplit le formulaire
        if (this.medecinId) {
          this.chargerMedecin(this.medecinId);
        }
      },
      error: (err) => this.erreur = lireErreur(err)
    });
  }

  chargerMedecin(id: number): void {
    this.medecinService.getById(id).subscribe({
      next: (m) => {
        // Comme au cours (chapitre 5, slide 18) : on retrouve l'objet de la liste pour que le <select> le sélectionne
        const specialiteChoisie = this.specialites.find(s => s.id === m.specialite.id);
        this.medecinForm.patchValue({ ...m, specialite: specialiteChoisie });
      },
      error: (err) => {
        this.erreur = lireErreur(err);
        this.introuvable = true;
      }
    });
  }

  champInvalide(nom: string): boolean {
    const champ = this.medecinForm.get(nom);
    return champ !== null && champ.invalid && champ.touched;
  }

  saveMedecin(): void {
    this.enCours = true;
    this.erreur = '';
    const valeurs = this.medecinForm.value;
    const data: Medecin = {
      ...valeurs,
      telephone: valeurs.telephone ? valeurs.telephone : undefined   // champ vide => non envoyé
    };

    const requete = this.medecinId
      ? this.medecinService.update(this.medecinId, data)
      : this.medecinService.add(data);

    requete.subscribe({
      next: () => this.enregistre.emit(),
      error: (err) => {
        this.erreur = lireErreur(err);   // ex. 409 : email déjà utilisé
        this.enCours = false;
      }
    });
  }
}
