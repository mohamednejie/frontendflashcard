import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

import {
  RecordAttemptResponse,
  HistoryResponse,
  StatsResponse
} from '../models/history.model';

@Injectable({
  providedIn: 'root'
})
export class HistoryService {

  private baseUrl = `${environment.apiUrl}/history`;

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) { }

  // 1. Enregistrer une tentative
  recordAttempt(userId: string, flashcardId: string, userAnswer: string): Observable<RecordAttemptResponse> {
    const body = {
      userId,
      flashcardId,
      userAnswer
    };
    return this.http.post<RecordAttemptResponse>(`${this.baseUrl}/record`, body, this.httpOptions);
  }

  // 2. Récupérer l'historique d'un utilisateur
  getUserHistory(userId: string): Observable<HistoryResponse> {
    return this.http.get<HistoryResponse>(`${this.baseUrl}/${userId}`, this.httpOptions);
  }

  // 3. Récupérer les statistiques d'un utilisateur
  getUserStats(userId: string): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.baseUrl}/stats/${userId}`, this.httpOptions);
  }
}