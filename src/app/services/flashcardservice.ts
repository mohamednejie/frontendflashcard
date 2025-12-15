import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Flashcard,FlasshcardResponse } from '../models/flashcard.model';
@Injectable({
  providedIn: 'root'
})
export class Flashcardservice {
  apiUrl=environment.apiUrl;
  constructor(private http:HttpClient){}

  getFlashcard():Observable<FlasshcardResponse> 
  {
    return this.http.get<FlasshcardResponse>(`${this.apiUrl}/card/get`)
  }
  createFlashCard(data:Partial<Flashcard>):Observable<Flashcard>{
    return this.http.post<Flashcard>(`${this.apiUrl}/card/post`,data);
  }
  updateFlashCard(id:string,data:Partial<Flashcard>):Observable<Flashcard>{
    return this.http.patch<Flashcard>(`${this.apiUrl}/card/update/${id}`,data);
  }
    deleteFlashCard(id:string):Observable<void>{
    return this.http.delete<void>(`${this.apiUrl}/card/delete/${id}`);
  }
  filterFlashCard(category: string):Observable<FlasshcardResponse>{
    return this.http.get<FlasshcardResponse>(`${this.apiUrl}/card/filter?category=${category}`)
  }
}
