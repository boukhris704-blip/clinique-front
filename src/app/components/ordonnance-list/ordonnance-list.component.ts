import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { OrdonnanceFormComponent } from '../ordonnance-form/ordonnance-form.component';
import { Ordonnance } from '../../model/ordonnance';
import { OrdonnanceService } from '../../service/ordonnance.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';
import { NomCompletPipe } from '../../pipe/nom-complet.pipe';

@Component({
  selector: 'app-ordonnance-list',
  standalone: true,
  imports: [CommonModule, OrdonnanceFormComponent, MessageComponent, NomCompletPipe],
  templateUrl: './ordonnance-list.component.html',
  styleUrl: './ordonnance-list.component.css'
})
export class OrdonnanceListComponent implements OnInit {
  ordonnances: Ordonnance[] = [];
  message = '';
  typeMessage = 'succes';
  showModal = false;              // fenêtre du formulaire ouverte ou non
  selectedId: number | null = null; // null = ajout, sinon id à modifier

  constructor(private route: ActivatedRoute, private router: Router, private ordonnanceService: OrdonnanceService) {}

  ngOnInit(): void {
    this.charger();
    // Routes /ordonnances/new et /ordonnances/:id/edit : on ouvre la fenêtre du formulaire
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.openModal(+idParam);                 // modification
    } else if (this.router.url.endsWith('/new')) {
      this.openModal(null);                     // ajout
    }
  }

  charger(): void {
    this.ordonnanceService.getAll().subscribe({
      next: (data) => this.ordonnances = data,
      error: (err) => {
        this.ordonnances = [];
        this.afficher(lireErreur(err), 'erreur');
      }
    });
  }

  createOrdonnance(): void {
    this.router.navigate(['/ordonnances/new']);
  }

  editOrdonnance(id: number): void {
    this.router.navigate(['/ordonnances', id, 'edit']);
  }

  deleteOrdonnance(id: number): void {
    if (window.confirm('Voulez-vous vraiment supprimer cette ordonnance ?')) {
      this.ordonnanceService.delete(id).subscribe({
        next: () => {
          this.afficher('Ordonnance supprimée.', 'succes');
          this.charger();
        },
        error: (err) => {
          this.afficher(lireErreur(err), 'erreur');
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
    this.router.navigate(['/ordonnances']);   // retour à la liste, qui se recharge
  }

  // Appelée quand l'enfant émet (annule)
  fermer(): void {
    this.showModal = false;
    this.router.navigate(['/ordonnances']);
  }

  afficher(texte: string, type: string): void {
    this.message = texte;
    this.typeMessage = type;
  }
}
