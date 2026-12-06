// Correspond à l'entité Java model/Patient.java
export interface Patient {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  dateNaissance: string;   // LocalDate en Java -> "AAAA-MM-JJ" en JSON
  age?: number;            // @Transient côté Java : calculé par le backend, lecture seule
}
