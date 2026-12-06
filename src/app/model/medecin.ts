import { Specialite } from './specialite';

// Correspond à l'entité Java model/Medecin.java (ManyToOne vers Specialite)
export interface Medecin {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  specialite: Specialite;
}
