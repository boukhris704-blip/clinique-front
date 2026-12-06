import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SpecialiteFormComponent } from '../specialite-form/specialite-form.component';
import { Specialite } from '../../model/specialite';
import { SpecialiteService } from '../../service/specialite.service';
import { lireErreur } from '../../service/erreur';
import { MessageComponent } from '../message/message.component';

@Component({
  selector: 'app-specialite-list',
  standalone: true,
  imports: [CommonModule, SpecialiteFormComponent, FormsModule, MessageComponent],
  templateUrl: './specialite-list.component.html',
  styleUrl: './specialite-list.component.css'
})
export class SpecialiteListComponent implements OnInit {
  specialites: Specialite[] = [];
  recherche = '';                 // liée au champ de recherche par [(ngModel)]
  chargement = false;
  message = '';
  typeMessage = 'succes';
  showModal = false;              // fenêtre du formulaire ouverte ou non
  selectedId: number | null = null; // null = ajout, sinon id à modifier

  constructor(private route: ActivatedRoute, private router: Router, private specialiteService: SpecialiteService) {}

  // ngOnInit : on charge les données dès que le composant est prêt (chapitre 5, slide 16)
  ngOnInit(): void {
    this.charger();
    // Routes /specialites/new et /specialites/:id/edit : on ouvre la fenêtre du formulaire
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.openModal(+idParam);                 // modification
    } else if (this.router.url.endsWith('/new')) {
      this.openModal(null);                     // ajout
    }
  }

  charger(): void {
    this.chargement = true;
    this.specialiteService.getAll().subscribe({
      next: (data) => {
        this.specialites = data;
        this.chargement = false;
      },
      error: (err) => {
        this.specialites = [];
        this.chargement = false;
        this.afficher(lireErreur(err), 'erreur');
      }
    });
  }

  // Liste filtrée selon le texte saisi dans la recherche
  get specialitesFiltrees(): Specialite[] {
    return this.specialites.filter(s => s.nom.toLowerCase().includes(this.recherche.toLowerCase()));
  }

  createSpecialite(): void {
    this.router.navigate(['/specialites/new']);
  }

  editSpecialite(id: number): void {
    this.router.navigate(['/specialites', id, 'edit']);
  }

  deleteSpecialite(id: number): void {
    if (window.confirm('Voulez-vous vraiment supprimer cette spécialité ?')) {
      this.specialiteService.delete(id).subscribe({
        next: () => {
          this.afficher('Spécialité supprimée.', 'succes');
          this.charger();
        },
        error: (err) => {
          this.afficher(lireErreur(err), 'erreur');   // ex. 409 : la spécialité a encore des médecins
          this.charger();                              // on recharge pour garder un affichage juste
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
    this.router.navigate(['/specialites']);   // retour à la liste, qui se recharge
  }

  // Appelée quand l'enfant émet (annule)
  fermer(): void {
    this.showModal = false;
    this.router.navigate(['/specialites']);
  }

  afficher(texte: string, type: string): void {
    this.message = texte;
    this.typeMessage = type;
  }
}
