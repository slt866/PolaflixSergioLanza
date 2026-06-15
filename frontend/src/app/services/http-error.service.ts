import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HttpErrorService {
  getErrorMessage(error: HttpErrorResponse): string {
    if (error.error instanceof ErrorEvent) {
      return `Error de cliente: ${error.error.message}`;
    }

    const message = error.error?.message || error.statusText || 'Error del servidor';
    return `Error ${error.status}: ${message}`;
  }

  handleError(error: HttpErrorResponse) {
    return throwError(() => this.getErrorMessage(error));
  }
}
