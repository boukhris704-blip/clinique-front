import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RendezVous } from '../model/rendez-vous';

// Service CRUD (chapitre 5, slide 23) : appelle l'API Spring Boot /api/rendezvous
@Injectable({ providedIn: 'root' })
export class RendezVousService {
  private apiUrl = 'http://localhost:8082/api/rendezvous';

  constructor(private http: HttpClient) {}

  getAll(): Observable<RendezVous[]> {
    return this.http.get<RendezVous[]>(this.apiUrl);
  }

  getById(id: number): Observable<RendezVous> {
    return this.http.get<RendezVous>(`${this.apiUrl}/${id}`);
  }

  add(rendezVous: RendezVous): Observable<RendezVous> {
    return this.http.post<RendezVous>(this.apiUrl, rendezVous);
  }

  update(id: number, rendezVous: RendezVous): Observable<RendezVous> {
    return this.http.put<RendezVous>(`${this.apiUrl}/${id}`, rendezVous);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Requête personnalisée n°2 du backend : GET /api/rendezvous/medecin/{id}?date=AAAA-MM-JJ
  getAgendaMedecin(medecinId: number, date: string): Observable<RendezVous[]> {
    return this.http.get<RendezVous[]>(`${this.apiUrl}/medecin/${medecinId}?date=${date}`);
  }

  // Historique d'un patient : GET /api/rendezvous/patient/{id}
  getByPatient(patientId: number): Observable<RendezVous[]> {
    return this.http.get<RendezVous[]>(`${this.apiUrl}/patient/${patientId}`);
  }

  // PATCH /api/rendezvous/{id}/annuler
  annuler(id: number): Observable<RendezVous> {
    return this.http.patch<RendezVous>(`${this.apiUrl}/${id}/annuler`, {});
  }

  // PATCH /api/rendezvous/{id}/terminer
  terminer(id: number): Observable<RendezVous> {
    return this.http.patch<RendezVous>(`${this.apiUrl}/${id}/terminer`, {});
  }
}
