import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RendezVousFormComponent } from '../rendez-vous-form/rendez-vous-form.component';
import { RendezVous } from '../../model/rendez-vous';
import { Medecin } from '../../model/medecin';
import { RendezVousService } from '../../service/rendez-vous.service';
import { MedecinService } from '../../service/medecin.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';
import { NomCompletPipe } from '../../pipe/nom-complet.pipe';
import { StatutRdvPipe } from '../../pipe/statut-rdv.pipe';

@Component({
  selector: 'app-rendez-vous-list',
  standalone: true,
  imports: [CommonModule, RendezVousFormComponent, FormsModule, MessageComponent, NomCompletPipe, StatutRdvPipe],
  templateUrl: './rendez-vous-list.component.html',
  styleUrl: './rendez-vous-list.component.css'
})
export class RendezVousListComponent implements OnInit {
  rendezVous: RendezVous[] = [];
  medecins: Medecin[] = [];
  medecinAgenda = 0;       // [(ngModel)] : médecin choisi pour l'agenda
  dateAgenda = '';         // [(ngModel)] : jour choisi pour l'agenda
  modeAgenda = false;
  message = '';
  typeMessage = 'succes';
  showModal = false;              // fenêtre du formulaire ouverte ou non
  selectedId: number | null = null; // null = ajout, sinon id à modifier

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private rendezVousService: RendezVousService,
    private medecinService: MedecinService
  ) {}

  ngOnInit(): void {
    this.charger();
    // Routes /rendezvous/new et /rendezvous/:id/edit : on ouvre la fenêtre du formulaire
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.openModal(+idParam);                 // modification
    } else if (this.router.url.endsWith('/new')) {
      this.openModal(null);                     // ajout
    }
    this.medecinService.getAll().subscribe({
      next: (data) => this.medecins = data,
      error: (err) => this.afficher(lireErreur(err), 'erreur')
    });
  }

  charger(): void {
    this.modeAgenda = false;
    this.rendezVousService.getAll().subscribe({
      next: (data) => this.rendezVous = data,
      error: (err) => {
        this.rendezVous = [];
        this.afficher(lireErreur(err), 'erreur');
      }
    });
  }

  // Requête personnalisée n°2 du backend : agenda d'un médecin pour un jour
  voirAgenda(): void {
    this.rendezVousService.getAgendaMedecin(this.medecinAgenda, this.dateAgenda).subscribe({
      next: (data) => {
        this.rendezVous = data;
        this.modeAgenda = true;
      },
      error: (err) => this.afficher(lireErreur(err), 'erreur')
    });
  }

  // Recharge la liste en restant dans le même mode (tous les rendez-vous ou agenda)
  rafraichir(): void {
    if (this.modeAgenda) {
      this.voirAgenda();
    } else {
      this.charger();
    }
  }

  createRendezVous(): void {
    this.router.navigate(['/rendezvous/new']);
  }

  editRendezVous(id: number): void {
    this.router.navigate(['/rendezvous', id, 'edit']);
  }

  terminer(id: number): void {
    this.rendezVousService.terminer(id).subscribe({
      next: () => {
        this.afficher('Rendez-vous terminé : vous pouvez maintenant créer une ordonnance.', 'succes');
        this.rafraichir();
      },
      error: (err) => {
        this.afficher(lireErreur(err), 'erreur');
        this.rafraichir();
      }
    });
  }

  annuler(id: number): void {
    if (window.confirm('Annuler ce rendez-vous ?')) {
      this.rendezVousService.annuler(id).subscribe({
        next: () => {
          this.afficher('Rendez-vous annulé.', 'succes');
          this.rafraichir();
        },
        error: (err) => {
          this.afficher(lireErreur(err), 'erreur');
          this.rafraichir();
        }
      });
    }
  }

  deleteRendezVous(id: number): void {
    if (window.confirm('Voulez-vous vraiment supprimer ce rendez-vous ?')) {
      this.rendezVousService.delete(id).subscribe({
        next: () => {
          this.afficher('Rendez-vous supprimé.', 'succes');
          this.rafraichir();
        },
        error: (err) => {
          this.afficher(lireErreur(err), 'erreur');   // ex. 409 : une ordonnance y est rattachée
          this.rafraichir();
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
    this.router.navigate(['/rendezvous']);   // retour à la liste, qui se recharge
  }

  // Appelée quand l'enfant émet (annule)
  fermer(): void {
    this.showModal = false;
    this.router.navigate(['/rendezvous']);
  }

  afficher(texte: string, type: string): void {
    this.message = texte;
    this.typeMessage = type;
  }
}
