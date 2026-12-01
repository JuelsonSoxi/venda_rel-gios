import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { mensagemErro } from '../../core/api-error';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="auth-shell">
      <a routerLink="/" class="auth-back">← Voltar à coleção</a>
      <section class="auth-card">
        <div class="auth-aside"><span class="eyebrow">TEMPUS LUANDA</span><h1>O tempo<br>é teu.</h1><p>Cria a tua conta e acompanha cada peça desde a reserva até à garantia.</p><span class="aside-mark">T.</span></div>
        <form class="auth-form" (ngSubmit)="submeter()">
          <span class="eyebrow">{{ registar ? 'FAZ PARTE DA TEMPUS' : 'BEM-VINDO DE VOLTA' }}</span>
          <h2>{{ registar ? 'Criar conta' : 'Entrar na tua conta' }}</h2>
          <p class="form-intro">{{ registar ? 'Os teus dados estão protegidos e são usados para gerir as compras.' : 'Acompanha os teus pedidos e a informação de garantia.' }}</p>
          @if (registar) {
            <label>Nome completo<input name="nome" [(ngModel)]="nome" autocomplete="name" required maxlength="100" placeholder="O teu nome"></label>
            <label>Telefone <span class="optional">(opcional)</span><input name="telefone" [(ngModel)]="telefone" autocomplete="tel" placeholder="+244 9xx xxx xxx"></label>
          }
          <label>Email profissional<input name="email" [(ngModel)]="email" type="email" autocomplete="email" required placeholder="nome@multitel.co.ao"></label>
          @if (email && !emailValido()) { <small class="field-error">Utiliza um endereço terminado em @multitel.co.ao.</small> }
          <label>Palavra-passe<input name="password" [(ngModel)]="password" type="password" [autocomplete]="registar ? 'new-password' : 'current-password'" required [minlength]="registar ? 8 : 1" placeholder="A tua palavra-passe"></label>
          @if (registar) { <small class="password-hint">Mínimo de 8 caracteres, com maiúscula, minúscula, número e símbolo.</small> }
          @if (erro()) { <div class="alert error" role="alert">{{ erro() }}</div> }
          <button class="btn gold full" [disabled]="aEnviar() || !formularioValido()">{{ aEnviar() ? 'A processar...' : (registar ? 'Criar conta' : 'Entrar') }}</button>
          <p class="auth-switch">{{ registar ? 'Já tens uma conta?' : 'Ainda não tens conta?' }} <a [routerLink]="registar ? '/entrar' : '/registar'">{{ registar ? 'Entrar' : 'Criar conta' }}</a></p>
          <small class="privacy-note">Ao continuar, aceitas que a Tempus utilize os teus dados para gerir a tua conta e compras.</small>
        </form>
      </section>
    </main>
  `,
})
export class AuthPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly registar = this.router.url.includes('registar');
  readonly aEnviar = signal(false);
  readonly erro = signal('');
  nome = '';
  telefone = '';
  email = '';
  password = '';

  emailValido(): boolean {
    return /^[A-Z0-9._%+-]+@multitel\.co\.ao$/i.test(this.email.trim());
  }

  private passwordValida(): boolean {
    return !this.registar || /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(this.password);
  }

  formularioValido(): boolean {
    return this.emailValido() && this.passwordValida() && (!this.registar || this.nome.trim().length > 0);
  }

  async submeter(): Promise<void> {
    if (!this.formularioValido() || this.aEnviar()) return;
    this.aEnviar.set(true);
    this.erro.set('');
    try {
      if (this.registar) {
        await this.auth.registar({
          nome: this.nome.trim(),
          email: this.email.trim(),
          telefone: this.telefone.trim(),
          password: this.password,
        });
      } else {
        await this.auth.entrar(this.email.trim(), this.password);
      }
      await this.router.navigateByUrl(this.auth.user()?.perfil === 'administrador' ? '/admin' : '/conta');
    } catch (error) {
      this.erro.set(mensagemErro(error));
    } finally {
      this.aEnviar.set(false);
    }
  }
}
