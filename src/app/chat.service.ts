import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';
// import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ChatService {

  // private api = environment.apiUrl;
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  ask(message: string): Observable<string> {
    return this.http.post(
      `${this.api}/chat/ask`,
      { message },
      { responseType: 'text' }
    );
  }
}