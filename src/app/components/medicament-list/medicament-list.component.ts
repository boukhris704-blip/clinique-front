import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MedicamentFormComponent } from '../medicament-form/medicament-form.component';
import { Medicament } from '../../model/medicament';
import { MedicamentService } from '../../service/medicament.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';

@Component({
  selector: 'app-medicament-list',
  standalone: true,
  imports: [CommonModule, MedicamentFormComponent, FormsModule, MessageComponent],
  templateUrl: './medicament-list.component.html',
  styleUrl: './medicament-list.component.css'
})
export class MedicamentListComponent implements OnInit {
  medicaments: Medicament[] = [];
  recherche = '';
  message = '';
  typeMessage = 'succes';
  showModal = false;              // fenêtre du formulaire ouverte ou non
  selectedId: number | null = null; // null = ajout, sinon id à modifier

  constructor(private route: ActivatedRoute, private router: Router, private medicamentService: MedicamentService) {}

  ngOnInit(): void {
    this.charger();
    // Routes /medicaments/new et /medicaments/:id/edit : on ouvre la fenêtre du formulaire
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.openModal(+idParam);                 // modification
    } else if (this.router.url.endsWith('/new')) {
      this.openModal(null);                     // ajout
    }
  }

  charger(): void {
    this.medicamentService.getAll().subscribe({
      next: (data) => this.medicaments = data,
      error: (err) => {
        this.medicaments = [];
        this.afficher(lireErreur(err), 'erreur');
      }
    });
  }

  get medicamentsFiltres(): Medicament[] {
    return this.medicaments.filter(m => m.nom.toLowerCase().includes(this.recherche.toLowerCase()));
  }

  createMedicament(): void {
    this.router.navigate(['/medicaments/new']);
  }

  editMedicament(id: number): void {
    this.router.navigate(['/medicaments', id, 'edit']);
  }

  deleteMedicament(id: number): void {
    if (window.confirm('Voulez-vous vraiment supprimer ce médicament ?')) {
      this.medicamentService.delete(id).subscribe({
        next: () => {
          this.afficher('Médicament supprimé.', 'succes');
          this.charger();
        },
        error: (err) => {
          this.afficher(lireErreur(err), 'erreur');   // ex. 409 : présent dans une ordonnance
          this.charger();
        }
      });
    }
  }

  // Ouvre la fenêtre du formulaire (même principe que openModal dans l'exemple du prof)
  openModal(id: number | null): void {
    this.selectedId = id;
    this.showModal = true;
  }

  // Appelée quand l'enfant émet (enregistre)
  onEnregistre(): void {
    this.showModal = false;
    this.router.navigate(['/medicaments']);   // retour à la liste, qui se recharge
  }

  // Appelée quand l'enfant émet (annule)
  fermer(): void {
    this.showModal = false;
    this.router.navigate(['/medicaments']);
  }

  afficher(texte: string, type: string): void {
    this.message = texte;
    this.typeMessage = type;
  }
}
