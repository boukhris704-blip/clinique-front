import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Ordonnance } from '../../model/ordonnance';
import { RendezVous } from '../../model/rendez-vous';
import { Medicament } from '../../model/medicament';
import { OrdonnanceService } from '../../service/ordonnance.service';
import { RendezVousService } from '../../service/rendez-vous.service';
import { MedicamentService } from '../../service/medicament.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';
import { NomCompletPipe } from '../../pipe/nom-complet.pipe';

@Component({
  selector: 'app-ordonnance-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MessageComponent, NomCompletPipe],
  templateUrl: './ordonnance-form.component.html',
  styleUrl: './ordonnance-form.component.css'
})
export class OrdonnanceFormComponent implements OnInit {
  // Fenêtre modale, comme l'exemple du prof (UserForm) : communication parent / enfant (chapitre 4)
  //  - @Input  id         : reçu de la liste (null = ajout, sinon modification)
  //  - @Output enregistre : prévient la liste que l'enregistrement a réussi
  //  - @Output annule     : prévient la liste qu'on ferme la fenêtre
  @Input() id: number | null = null;
  @Output() enregistre = new EventEmitter<void>();
  @Output() annule = new EventEmitter<void>();

  ordonnanceForm: FormGroup;
  rendezVousTermines: RendezVous[] = [];   // règle du backend : ordonnance seulement pour un rendez-vous TERMINE
  medicaments: Medicament[] = [];
  ordonnanceId: number | null = null;
  ordonnanceChargee: Ordonnance | null = null;
  erreur = '';
  introuvable = false;
  enCours = false;

  constructor(
    private fb: FormBuilder,
    private ordonnanceService: OrdonnanceService,
    private rendezVousService: RendezVousService,
    private medicamentService: MedicamentService
  ) {
    // Mêmes règles que l'entité Java Ordonnance (@NotBlank, @Size(max = 500), @NotNull, @NotEmpty)
    this.ordonnanceForm = this.fb.group({
      instructions: ['', [Validators.required, Validators.maxLength(500)]],
      rendezVous: [null, Validators.required],
      medicaments: [[], Validators.required]    // tableau vide => invalide (au moins un médicament)
    });
  }

  ngOnInit(): void {
    this.ordonnanceId = this.id;

    this.medicamentService.getAll().subscribe({
      next: (medicaments) => {
        this.medicaments = medicaments;
        this.rendezVousService.getAll().subscribe({
          next: (rdvs) => {
            this.rendezVousTermines = rdvs.filter(r => r.statut === 'TERMINE');
            if (this.ordonnanceId) {
              this.chargerOrdonnance(this.ordonnanceId);
            }
          },
          error: (err) => this.erreur = lireErreur(err)
        });
      },
      error: (err) => this.erreur = lireErreur(err)
    });
  }

  chargerOrdonnance(id: number): void {
    this.ordonnanceService.getById(id).subscribe({
      next: (o) => {
        this.ordonnanceChargee = o;
        // On retrouve les objets des listes pour que les <select> les sélectionnent (chapitre 5, slide 18)
        const medicamentsChoisis = this.medicaments.filter(m => o.medicaments.some(om => om.id === m.id));
        this.ordonnanceForm.patchValue({
          instructions: o.instructions,
          rendezVous: this.rendezVousTermines.find(r => r.id === o.rendezVous.id),
          medicaments: medicamentsChoisis
        });
      },
      error: (err) => {
        this.erreur = lireErreur(err);
        this.introuvable = true;
      }
    });
  }

  champInvalide(nom: string): boolean {
    const champ = this.ordonnanceForm.get(nom);
    return champ !== null && champ.invalid && champ.touched;
  }

  saveOrdonnance(): void {
    this.enCours = true;
    this.erreur = '';
    const data: Ordonnance = this.ordonnanceForm.value;

    const requete = this.ordonnanceId
      ? this.ordonnanceService.update(this.ordonnanceId, data)
      : this.ordonnanceService.add(data);

    requete.subscribe({
      next: () => this.enregistre.emit(),
      error: (err) => {
        this.erreur = lireErreur(err);   // 400 : rendez-vous non terminé, 404 : médicament introuvable
        this.enCours = false;
      }
    });
  }
}
