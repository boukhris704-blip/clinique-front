import { RendezVous } from './rendez-vous';
import { Medicament } from './medicament';

// Correspond à l'entité Java model/Ordonnance.java (ManyToOne RendezVous, ManyToMany Medicament)
export interface Ordonnance {
  id?: number;
  dateEmission?: string;      // fixée par le backend (date du jour)
  instructions: string;
  rendezVous: RendezVous;
  medicaments: Medicament[];
}
