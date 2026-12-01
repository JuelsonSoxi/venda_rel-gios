import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api-config';
import { ApiLista } from './models';

@Injectable({ providedIn: 'root' })
export class TempusApi {
  private readonly http = inject(HttpClient);

  lista<T>(rota: string, parametros: Record<string, string | number | undefined> = {}) {
    const query = new URLSearchParams();
    for (const [chave, valor] of Object.entries(parametros)) {
      if (valor !== undefined && valor !== '') query.set(chave, String(valor));
    }
    return firstValueFrom(this.http.get<ApiLista<T>>(`${API_URL}${rota}?${query.toString()}`));
  }

  post<T>(rota: string, dados: unknown) {
    return firstValueFrom(this.http.post<T>(`${API_URL}${rota}`, dados));
  }

  patch<T>(rota: string, dados: unknown) {
    return firstValueFrom(this.http.patch<T>(`${API_URL}${rota}`, dados));
  }

  delete(rota: string) {
    return firstValueFrom(this.http.delete<void>(`${API_URL}${rota}`));
  }
}
