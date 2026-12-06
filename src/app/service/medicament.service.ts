import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medicament } from '../model/medicament';

// Service CRUD (chapitre 5, slide 23) : appelle l'API Spring Boot /api/medicaments
@Injectable({ providedIn: 'root' })
export class MedicamentService {
  private apiUrl = 'http://localhost:8082/api/medicaments';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Medicament[]> {
    return this.http.get<Medicament[]>(this.apiUrl);
  }

  getById(id: number): Observable<Medicament> {
    return this.http.get<Medicament>(`${this.apiUrl}/${id}`);
  }

  add(medicament: Medicament): Observable<Medicament> {
    return this.http.post<Medicament>(this.apiUrl, medicament);
  }

  update(id: number, medicament: Medicament): Observable<Medicament> {
    return this.http.put<Medicament>(`${this.apiUrl}/${id}`, medicament);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Requête personnalisée n°3 du backend : GET /api/medicaments/patient/{patientId}
  getByPatient(patientId: number): Observable<Medicament[]> {
    return this.http.get<Medicament[]>(`${this.apiUrl}/patient/${patientId}`);
  }
}
