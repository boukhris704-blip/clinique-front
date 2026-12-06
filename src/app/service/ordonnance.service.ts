import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ordonnance } from '../model/ordonnance';

// Service CRUD (chapitre 5, slide 23) : appelle l'API Spring Boot /api/ordonnances
@Injectable({ providedIn: 'root' })
export class OrdonnanceService {
  private apiUrl = 'http://localhost:8082/api/ordonnances';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Ordonnance[]> {
    return this.http.get<Ordonnance[]>(this.apiUrl);
  }

  getById(id: number): Observable<Ordonnance> {
    return this.http.get<Ordonnance>(`${this.apiUrl}/${id}`);
  }

  add(ordonnance: Ordonnance): Observable<Ordonnance> {
    return this.http.post<Ordonnance>(this.apiUrl, ordonnance);
  }

  update(id: number, ordonnance: Ordonnance): Observable<Ordonnance> {
    return this.http.put<Ordonnance>(`${this.apiUrl}/${id}`, ordonnance);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
