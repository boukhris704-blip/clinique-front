import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RendezVous } from '../../model/rendez-vous';
import { Patient } from '../../model/patient';
import { Medecin } from '../../model/medecin';
import { RendezVousService } from '../../service/rendez-vous.service';
import { PatientService } from '../../service/patient.service';
import { MedecinService } from '../../service/medecin.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';
import { NomCompletPipe } from '../../pipe/nom-complet.pipe';

@Component({
  selector: 'app-rendez-vous-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MessageComponent, NomCompletPipe],
  templateUrl: './rendez-vous-form.component.html',
  styleUrl: './rendez-vous-form.component.css'
})
export class RendezVousFormComponent implements OnInit {
  // Fenêtre modale, comme l'exemple du prof (UserForm) : communication parent / enfant (chapitre 4)
  //  - @Input  id         : reçu de la liste (null = ajout, sinon modification)
  //  - @Output enregistre : prévient la liste que l'enregistrement a réussi
  //  - @Output annule     : prévient la liste qu'on ferme la fenêtre
  @Input() id: number | null = null;
  @Output() enregistre = new EventEmitter<void>();
  @Output() annule = new EventEmitter<void>();

  rendezVousForm: FormGroup;
  patients: Patient[] = [];
  medecins: Medecin[] = [];
  rendezVousId: number | null = null;
  erreur = '';
  introuvable = false;
  enCours = false;

  constructor(
    private fb: FormBuilder,
    private rendezVousService: RendezVousService,
    private patientService: PatientService,
    private medecinService: MedecinService
  ) {
    // Mêmes règles que l'entité Java RendezVous (@NotNull, @Size(max = 255))
    // Les règles métier (date future, horaires 08:00-17:59, créneau libre) sont vérifiées par le backend
    this.rendezVousForm = this.fb.group({
      dateHeure: ['', Validators.required],
      motif: ['', Validators.maxLength(255)],
      patient: [null, Validators.required],
      medecin: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.rendezVousId = this.id;

    // On charge les patients, puis les médecins, puis (en modification) le rendez-vous
    this.patientService.getAll().subscribe({
      next: (patients) => {
        this.patients = patients;
        this.medecinService.getAll().subscribe({
          next: (medecins) => {
            this.medecins = medecins;
            if (this.rendezVousId) {
              this.chargerRendezVous(this.rendezVousId);
            }
          },
          error: (err) => this.erreur = lireErreur(err)
        });
      },
      error: (err) => this.erreur = lireErreur(err)
    });
  }

  chargerRendezVous(id: number): void {
    this.rendezVousService.getById(id).subscribe({
      next: (r) => {
        // Règle du backend : seul un rendez-vous PLANIFIE peut être modifié
        if (r.statut !== 'PLANIFIE') {
          this.erreur = 'Ce rendez-vous ne peut plus être modifié.';
          this.introuvable = true;
          return;
        }
        this.rendezVousForm.patchValue({
          dateHeure: r.dateHeure.substring(0, 16),   // "2027-01-12T09:00:00" -> "2027-01-12T09:00" pour <input type="datetime-local">
          motif: r.motif,
          patient: this.patients.find(p => p.id === r.patient.id),
          medecin: this.medecins.find(m => m.id === r.medecin.id)
        });
      },
      error: (err) => {
        this.erreur = lireErreur(err);
        this.introuvable = true;
      }
    });
  }

  champInvalide(nom: string): boolean {
    const champ = this.rendezVousForm.get(nom);
    return champ !== null && champ.invalid && champ.touched;
  }

  saveRendezVous(): void {
    this.enCours = true;
    this.erreur = '';
    const data: RendezVous = this.rendezVousForm.value;

    const requete = this.rendezVousId
      ? this.rendezVousService.update(this.rendezVousId, data)
      : this.rendezVousService.add(data);

    requete.subscribe({
      next: () => this.enregistre.emit(),
      error: (err) => {
        this.erreur = lireErreur(err);   // 400 : date passée / hors horaires, 409 : créneau déjà pris
        this.enCours = false;
      }
    });
  }
}
