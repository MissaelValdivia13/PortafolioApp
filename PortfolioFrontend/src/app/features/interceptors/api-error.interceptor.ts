import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export interface AppHttpError {
  status: number;
  message: string;
}

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Unexpected error while communicating with the server.';

      if (error.status === 0) {
        message = 'Cannot connect to the .NET API (https://localhost:7142). Make sure it is running and CORS allows http://localhost:4200.';
      } else if (error.status === 429) {
        message = 'Too many requests. Please wait a moment and try again.';
      } else if (error.status === 404) {
        message = 'Requested resource was not found.';
      } else if (error.error?.detail) {
        message = error.error.detail;
      } else if (error.error?.title) {
        message = error.error.title;
      }

      return throwError(() => ({ status: error.status, message } satisfies AppHttpError));
    })
  );
};