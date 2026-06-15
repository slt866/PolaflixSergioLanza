import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApiResponse, Serie, ProgresoSerie, Usuario } from './models';
import { HttpErrorService } from './http-error.service';

@Injectable({
  providedIn: 'root'
})
export class UsuarioSeriesService {
  private apiUrl = environment.apiUrl;
  private httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

  constructor(private http: HttpClient, private httpErrorService: HttpErrorService) {}

  // Emits when user progreso changes (mark/unmark a chapter)
  private _progresoChanged = new Subject<void>();
  progresoChanged$ = this._progresoChanged.asObservable();

  addSeriePendiente(usuarioId: number, serieId: number): Observable<Usuario> {
    return this.http
      .post<ApiResponse<Usuario>>(`${this.apiUrl}/usuarios/${usuarioId}/series/${serieId}`, {}, this.httpOptions)
      .pipe(
        map(response => response.data),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }

  getSeriesPendientes(usuarioId: number): Observable<Serie[]> {
    return this.http
      .get<ApiResponse<Serie[]>>(`${this.apiUrl}/usuarios/${usuarioId}/series/pendientes`, this.httpOptions)
      .pipe(
        map(response => response.data ?? []),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }

  getSeriesEmpezadas(usuarioId: number): Observable<Serie[]> {
    return this.http
      .get<ApiResponse<Serie[]>>(`${this.apiUrl}/usuarios/${usuarioId}/series/empezadas`, this.httpOptions)
      .pipe(
        map(response => response.data ?? []),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }

  getSeriesTerminadas(usuarioId: number): Observable<Serie[]> {
    return this.http
      .get<ApiResponse<Serie[]>>(`${this.apiUrl}/usuarios/${usuarioId}/series/terminadas`, this.httpOptions)
      .pipe(
        map(response => response.data ?? []),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }

  marcarCapituloVisto(usuarioId: number, serieId: number, temp: number, cap: number): Observable<Usuario> {
    return this.http
      .post<ApiResponse<Usuario>>(
        `${this.apiUrl}/usuarios/${usuarioId}/capitulos/visto?serieId=${serieId}&temp=${temp}&cap=${cap}`,
        {},
        this.httpOptions
      )
      .pipe(
        map(response => response.data),
        tap(() => this._progresoChanged.next()),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }

  getProgresoSerie(usuarioId: number, serieId: number): Observable<ProgresoSerie> {
    return this.http
      .get<ApiResponse<ProgresoSerie>>(`${this.apiUrl}/usuarios/${usuarioId}/progreso/${serieId}`, this.httpOptions)
      .pipe(
        map(response => response.data),
        catchError(error => this.httpErrorService.handleError(error))
      );
  }
}
