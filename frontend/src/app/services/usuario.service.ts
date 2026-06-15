import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApiResponse, Usuario } from './models';
import { HttpErrorService } from './http-error.service';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private apiUrl = environment.apiUrl;
  private httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

  constructor(private http: HttpClient, private httpErrorService: HttpErrorService) {}

  getUsuarioById(usuarioId: number): Observable<Usuario> {
    return this.http
      .get<ApiResponse<Usuario>>(`${this.apiUrl}/usuarios/${usuarioId}`, this.httpOptions)
      .pipe(
        map(response => response.data),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }
}
