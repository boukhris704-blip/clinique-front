import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientFormComponent } from '../patient-form/patient-form.component';
import { Patient } from '../../model/patient';
import { PatientService } from '../../service/patient.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';
import { PatientCardComponent } from '../patient-card/patient-card.component';

// Composant PARENT : il transmet chaque patient à l'enfant <app-patient-card> (@Input)
// et réagit à l'événement (supprimer) émis par l'enfant (@Output + EventEmitter)
@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, PatientFormComponent, FormsModule, MessageComponent, PatientCardComponent],
  templateUrl: './patient-list.component.html',
  styleUrl: './patient-list.component.css'
})
export class PatientListComponent implements OnInit {
  patients: Patient[] = [];
  recherche = '';
  message = '';
  typeMessage = 'succes';
  showModal = false;              // fenêtre du formulaire ouverte ou non
  selectedId: number | null = null; // null = ajout, sinon id à modifier

  constructor(private route: ActivatedRoute, private router: Router, private patientService: PatientService) {}

  ngOnInit(): void {
    this.charger();
    // Routes /patients/new et /patients/:id/edit : on ouvre la fenêtre du formulaire
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.openModal(+idParam);                 // modification
    } else if (this.router.url.endsWith('/new')) {
      this.openModal(null);                     // ajout
    }
  }

  charger(): void {
    this.patientService.getAll().subscribe({
      next: (data) => this.patients = data,
      error: (err) => {
        this.patients = [];
        this.afficher(lireErreur(err), 'erreur');
      }
    });
  }

  get patientsFiltres(): Patient[] {
    const texte = this.recherche.toLowerCase();
    return this.patients.filter(p =>
      p.nom.toLowerCase().includes(texte) || p.prenom.toLowerCase().includes(texte));
  }

  createPatient(): void {
    this.router.navigate(['/patients/new']);
  }

  // Appelée quand l'enfant émet l'événement (supprimer)
  onSupprimer(id: number): void {
    if (window.confirm('Voulez-vous vraiment supprimer ce patient ?')) {
      this.patientService.delete(id).subscribe({
        next: () => {
          this.afficher('Patient supprimé.', 'succes');
          this.charger();
        },
        error: (err) => {
          this.afficher(lireErreur(err), 'erreur');   // ex. 409 : le patient a des rendez-vous
          this.charger();
        }
      });
    }
  }

  editPatient(id: number): void {
    this.router.navigate(['/patients', id, 'edit']);
  }

  // Ouvre la fenêtre du formulaire (même principe que openModal dans l'exemple du prof)
  openModal(id: number | null): void {
    this.selectedId = id;
    this.showModal = true;
  }

  // Appelée quand l'enfant émet (enregistre)
  onEnregistre(): void {
    this.showModal = false;
    this.router.navigate(['/patients']);   // retour à la liste, qui se recharge
  }

  // Appelée quand l'enfant émet (annule)
  fermer(): void {
    this.showModal = false;
    this.router.navigate(['/patients']);
  }

  afficher(texte: string, type: string): void {
    this.message = texte;
    this.typeMessage = type;
  }
}
