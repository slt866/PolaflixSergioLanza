import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApiResponse, Serie, Temporada } from './models';
import { HttpErrorService } from './http-error.service';

@Injectable({
  providedIn: 'root'
})
export class SerieService {
  private apiUrl = environment.apiUrl;
  private httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

  constructor(private http: HttpClient, private httpErrorService: HttpErrorService) {}

  getSeries(): Observable<Serie[]> {
    return this.http
      .get<ApiResponse<Serie[]>>(`${this.apiUrl}/series`, this.httpOptions)
      .pipe(
        map(response => response.data ?? []),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }

  getSerieById(serieId: number): Observable<Serie> {
    return this.http
      .get<ApiResponse<Serie>>(`${this.apiUrl}/series/${serieId}`, this.httpOptions)
      .pipe(
        map(response => response.data),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }

  getTemporadasDeSerie(serieId: number): Observable<Temporada[]> {
    return this.http
      .get<Temporada[]>(`${this.apiUrl}/series/${serieId}/temporadas`, this.httpOptions)
      .pipe(catchError(error => this.httpErrorService.handleError(error)));
  }
}
