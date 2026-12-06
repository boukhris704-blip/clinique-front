import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MedecinFormComponent } from '../medecin-form/medecin-form.component';
import { Medecin } from '../../model/medecin';
import { Specialite } from '../../model/specialite';
import { MedecinService } from '../../service/medecin.service';
import { SpecialiteService } from '../../service/specialite.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';
import { NomCompletPipe } from '../../pipe/nom-complet.pipe';

@Component({
  selector: 'app-medecin-list',
  standalone: true,
  imports: [CommonModule, MedecinFormComponent, FormsModule, MessageComponent, NomCompletPipe],
  templateUrl: './medecin-list.component.html',
  styleUrl: './medecin-list.component.css'
})
export class MedecinListComponent implements OnInit {
  medecins: Medecin[] = [];
  specialites: Specialite[] = [];
  specialiteChoisie = '';          // nom de la spécialité choisie dans le filtre ([(ngModel)])
  message = '';
  typeMessage = 'succes';
  showModal = false;              // fenêtre du formulaire ouverte ou non
  selectedId: number | null = null; // null = ajout, sinon id à modifier

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private medecinService: MedecinService,
    private specialiteService: SpecialiteService
  ) {}

  ngOnInit(): void {
    this.charger();
    // Routes /medecins/new et /medecins/:id/edit : on ouvre la fenêtre du formulaire
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.openModal(+idParam);                 // modification
    } else if (this.router.url.endsWith('/new')) {
      this.openModal(null);                     // ajout
    }
    this.specialiteService.getAll().subscribe({
      next: (data) => this.specialites = data,
      error: (err) => this.afficher(lireErreur(err), 'erreur')
    });
  }

  charger(): void {
    this.medecinService.getAll().subscribe({
      next: (data) => this.medecins = data,
      error: (err) => {
        this.medecins = [];
        this.afficher(lireErreur(err), 'erreur');
      }
    });
  }

  // Utilise la requête personnalisée n°1 du backend : médecins d'une spécialité
  filtrer(): void {
    if (this.specialiteChoisie === '') {
      this.charger();
      return;
    }
    this.medecinService.getBySpecialite(this.specialiteChoisie).subscribe({
      next: (data) => this.medecins = data,
      error: (err) => {
        this.medecins = [];
        this.afficher(lireErreur(err), 'erreur');
      }
    });
  }

  createMedecin(): void {
    this.router.navigate(['/medecins/new']);
  }

  editMedecin(id: number): void {
    this.router.navigate(['/medecins', id, 'edit']);
  }

  deleteMedecin(id: number): void {
    if (window.confirm('Voulez-vous vraiment supprimer ce médecin ?')) {
      this.medecinService.delete(id).subscribe({
        next: () => {
          this.afficher('Médecin supprimé.', 'succes');
          this.filtrer();
        },
        error: (err) => {
          this.afficher(lireErreur(err), 'erreur');   // ex. 409 : le médecin a des rendez-vous
          this.filtrer();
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
    this.router.navigate(['/medecins']);   // retour à la liste, qui se recharge
  }

  // Appelée quand l'enfant émet (annule)
  fermer(): void {
    this.showModal = false;
    this.router.navigate(['/medecins']);
  }

  afficher(texte: string, type: string): void {
    this.message = texte;
    this.typeMessage = type;
  }
}
