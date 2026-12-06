import { Patient } from './patient';
import { Medecin } from './medecin';

// Correspond à l'enum Java model/StatutRendezVous.java
export type StatutRendezVous = 'PLANIFIE' | 'TERMINE' | 'ANNULE';

// Correspond à l'entité Java model/RendezVous.java
export interface RendezVous {
  id?: number;
  dateHeure: string;          // LocalDateTime en Java -> "AAAA-MM-JJTHH:MM:SS" en JSON
  statut?: StatutRendezVous;  // fixé par le backend (PLANIFIE à la création)
  motif?: string;
  patient: Patient;
  medecin: Medecin;
}
