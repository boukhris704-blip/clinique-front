import { Routes } from '@angular/router';

import { SpecialiteListComponent } from './components/specialite-list/specialite-list.component';
import { MedecinListComponent } from './components/medecin-list/medecin-list.component';
import { PatientListComponent } from './components/patient-list/patient-list.component';
import { PatientDetailComponent } from './components/patient-detail/patient-detail.component';
import { MedicamentListComponent } from './components/medicament-list/medicament-list.component';
import { RendezVousListComponent } from './components/rendez-vous-list/rendez-vous-list.component';
import { OrdonnanceListComponent } from './components/ordonnance-list/ordonnance-list.component';

// Même principe que le cours (chapitre 5, slide 22) et que l'exemple du prof :
// liste, ajout (new), modification (:id/edit) et détails (:id).
// Les routes new et :id/edit affichent la liste avec la fenêtre modale du formulaire ouverte
// (comme users/new et users/:id/edit + UserForm dans l'exemple du prof).
export const routes: Routes = [
  { path: 'specialites', component: SpecialiteListComponent },
  { path: 'specialites/new', component: SpecialiteListComponent },        // ajout (fenêtre ouverte)
  { path: 'specialites/:id/edit', component: SpecialiteListComponent },   // modification (fenêtre ouverte)

  { path: 'medecins', component: MedecinListComponent },
  { path: 'medecins/new', component: MedecinListComponent },        // ajout (fenêtre ouverte)
  { path: 'medecins/:id/edit', component: MedecinListComponent },   // modification (fenêtre ouverte)

  { path: 'patients', component: PatientListComponent },
  { path: 'patients/new', component: PatientListComponent },        // ajout (fenêtre ouverte)
  { path: 'patients/:id/edit', component: PatientListComponent },   // modification (fenêtre ouverte)
  { path: 'patients/:id', component: PatientDetailComponent },

  { path: 'medicaments', component: MedicamentListComponent },
  { path: 'medicaments/new', component: MedicamentListComponent },        // ajout (fenêtre ouverte)
  { path: 'medicaments/:id/edit', component: MedicamentListComponent },   // modification (fenêtre ouverte)

  { path: 'rendezvous', component: RendezVousListComponent },
  { path: 'rendezvous/new', component: RendezVousListComponent },        // ajout (fenêtre ouverte)
  { path: 'rendezvous/:id/edit', component: RendezVousListComponent },   // modification (fenêtre ouverte)

  { path: 'ordonnances', component: OrdonnanceListComponent },
  { path: 'ordonnances/new', component: OrdonnanceListComponent },        // ajout (fenêtre ouverte)
  { path: 'ordonnances/:id/edit', component: OrdonnanceListComponent },   // modification (fenêtre ouverte)

  { path: '', redirectTo: '/rendezvous', pathMatch: 'full' }
];
