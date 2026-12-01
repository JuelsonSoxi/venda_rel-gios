import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api-config';
import { Usuario } from './models';

interface Sessao {
  token: string;
  utilizador: Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly sessao: Sessao | null = this.lerSessao();
  readonly user = signal<Usuario | null>(this.sessao?.utilizador ?? null);
  readonly token = signal<string | null>(this.sessao?.token ?? null);
  readonly aviso = signal('');

  private lerSessao(): Sessao | null {
    try {
      const valor = localStorage.getItem('tempus.sessao');
      return valor ? JSON.parse(valor) as Sessao : null;
    } catch (error) {
      console.error('Não foi possível restaurar a sessão guardada.', error);
      localStorage.removeItem('tempus.sessao');
      return null;
    }
  }

  async entrar(email: string, password: string): Promise<void> {
    const resposta = await firstValueFrom(this.http.post<{ token: string; utilizador: Usuario }>(
      `${API_URL}/autenticacao/entrar`, { email, password },
    ));
    this.guardarSessao(resposta.token, resposta.utilizador);
  }

  async registar(dados: { nome: string; email: string; telefone: string; password: string }): Promise<void> {
    const resposta = await firstValueFrom(this.http.post<{ token: string; utilizador: Usuario }>(
      `${API_URL}/autenticacao/registar`, dados,
    ));
    this.guardarSessao(resposta.token, resposta.utilizador);
  }

  private guardarSessao(token: string, utilizador: Usuario): void {
    localStorage.setItem('tempus.sessao', JSON.stringify({ token, utilizador }));
    this.token.set(token);
    this.user.set(utilizador);
  }

  async logout(): Promise<void> {
    try {
      if (this.token()) await firstValueFrom(this.http.post(`${API_URL}/autenticacao/sair`, {}));
    } catch (error) {
      console.error('Não foi possível invalidar o token na API.', error);
      this.aviso.set('A sessão local terminou, mas não foi possível notificar a API.');
    } finally {
      localStorage.removeItem('tempus.sessao');
      this.token.set(null);
      this.user.set(null);
      await this.router.navigateByUrl('/');
    }
  }
}
