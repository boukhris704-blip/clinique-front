import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medecin } from '../model/medecin';

// Service CRUD (chapitre 5, slide 23) : appelle l'API Spring Boot /api/medecins
@Injectable({ providedIn: 'root' })
export class MedecinService {
  private apiUrl = 'http://localhost:8082/api/medecins';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Medecin[]> {
    return this.http.get<Medecin[]>(this.apiUrl);
  }

  getById(id: number): Observable<Medecin> {
    return this.http.get<Medecin>(`${this.apiUrl}/${id}`);
  }

  add(medecin: Medecin): Observable<Medecin> {
    return this.http.post<Medecin>(this.apiUrl, medecin);
  }

  update(id: number, medecin: Medecin): Observable<Medecin> {
    return this.http.put<Medecin>(`${this.apiUrl}/${id}`, medecin);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Requête personnalisée n°1 du backend : GET /api/medecins/specialite/{nom}
  getBySpecialite(nom: string): Observable<Medecin[]> {
    return this.http.get<Medecin[]>(`${this.apiUrl}/specialite/${encodeURIComponent(nom)}`);
  }
}
