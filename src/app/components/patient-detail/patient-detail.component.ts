import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Patient } from '../../model/patient';
import { RendezVous } from '../../model/rendez-vous';
import { Medicament } from '../../model/medicament';
import { PatientService } from '../../service/patient.service';
import { RendezVousService } from '../../service/rendez-vous.service';
import { MedicamentService } from '../../service/medicament.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';
import { NomCompletPipe } from '../../pipe/nom-complet.pipe';
import { StatutRdvPipe } from '../../pipe/statut-rdv.pipe';
import { PatientFormComponent } from '../patient-form/patient-form.component';

// Vue "détails" : route /patients/:id
@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MessageComponent, NomCompletPipe, StatutRdvPipe, PatientFormComponent],
  templateUrl: './patient-detail.component.html',
  styleUrl: './patient-detail.component.css'
})
export class PatientDetailComponent implements OnInit {
  patient: Patient | null = null;
  historique: RendezVous[] = [];
  medicaments: Medicament[] = [];
  erreur = '';
  showModal = false;

  constructor(
    private route: ActivatedRoute,
    private patientService: PatientService,
    private rendezVousService: RendezVousService,
    private medicamentService: MedicamentService
  ) {}

  ngOnInit(): void {
    this.charger();
  }

  // Après une modification dans la fenêtre : on ferme et on recharge
  onEnregistre(): void {
    this.showModal = false;
    this.charger();
  }

  charger(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.patientService.getById(id).subscribe({
      next: (p) => {
        this.patient = p;
        // Historique des rendez-vous : GET /api/rendezvous/patient/{id}
        this.rendezVousService.getByPatient(id).subscribe({
          next: (data) => this.historique = data,
          error: (err) => this.erreur = lireErreur(err)
        });
        // Requête personnalisée n°3 : GET /api/medicaments/patient/{id}
        this.medicamentService.getByPatient(id).subscribe({
          next: (data) => this.medicaments = data,
          error: (err) => this.erreur = lireErreur(err)
        });
      },
      error: (err) => this.erreur = lireErreur(err)   // 404 : ce patient n'existe pas
    });
  }
}
