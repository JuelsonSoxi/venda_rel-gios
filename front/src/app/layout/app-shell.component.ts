import { Component, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <header class="top">
      <a class="brand" routerLink="/"><span class="mono">TEMPUS</span><span>LUANDA</span></a>
      <nav aria-label="Navegação principal">
        <a href="/#catalogo" (click)="irParaColecao($event)">Coleção</a>
        @if (auth.user()) {
          @if (auth.user()?.perfil === 'administrador') {
            <a routerLink="/admin">Painel de gestão</a>
          } @else {
            <a routerLink="/conta">A minha conta</a>
          }
          <button class="nav-action" (click)="confirmarSaida()">Sair</button>
        } @else {
          <a routerLink="/entrar">Entrar</a>
          <a class="nav-register" routerLink="/registar">Criar conta</a>
        }
      </nav>
    </header>
    @if (auth.aviso()) { <div class="session-notice" role="status">{{ auth.aviso() }}</div> }
    <router-outlet />
    <footer class="site-footer">
      <div class="wrap footer-invite">
        <div><span class="eyebrow">O TEU PRÓXIMO CAPÍTULO</span><h2>Encontra a peça que acompanha o teu tempo.</h2></div>
        <a class="btn gold" href="/#catalogo" (click)="irParaColecao($event)">Explorar coleção <span aria-hidden="true">↗</span></a>
      </div>
      <div class="wrap footer-main">
        <div class="footer-brand">
          <a class="brand" routerLink="/"><span class="mono">TEMPUS</span><span>LUANDA</span></a>
          <p>Peças intemporais.<br>Confiança em cada detalhe.</p>
          <span class="footer-location">LUANDA · ANGOLA</span>
        </div>
        <div class="footer-links">
          <h2>Descobrir</h2>
          <a href="/#catalogo" (click)="irParaColecao($event)">A coleção</a>
          <a routerLink="/entrar">Área de cliente</a>
        </div>
        <div class="footer-contact">
          <h2>Atendimento</h2>
          <p>Luanda, Angola</p>
          <a href="mailto:contacto@tempus.co.ao">contacto@tempus.co.ao</a>
          <nav class="footer-socials" aria-label="Redes sociais Tempus">
            <a href="https://www.facebook.com/tempus.multitel.co.ao/" target="_blank" rel="noopener noreferrer" aria-label="Facebook Tempus">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z"/></svg>
            </a>
            <a href="https://wa.me/244932204229" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Tempus">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a8.8 8.8 0 0 0-7.5 13.4L3.3 21l4.8-1.2A8.8 8.8 0 1 0 12 3Zm0 15.8a7 7 0 0 1-3.5-.9l-.3-.2-2.8.7.7-2.7-.2-.3A7 7 0 1 1 12 18.8Zm3.9-5.2c-.2-.1-1.3-.7-1.5-.7s-.4-.1-.5.1-.6.7-.8.9-.3.2-.5.1a5.8 5.8 0 0 1-1.7-1.1 6.4 6.4 0 0 1-1.2-1.5c-.1-.2 0-.3.1-.4l.4-.5.2-.4v-.4c0-.1-.5-1.2-.7-1.6-.2-.4-.4-.3-.5-.3h-.4c-.2 0-.4.1-.6.3s-.8.8-.8 1.9.8 2.2.9 2.4a9.5 9.5 0 0 0 3.6 3.2c1.4.6 1.9.7 2.6.6.4 0 1.3-.5 1.5-1s.2-.9.2-1-.1-.2-.3-.3Z"/></svg>
            </a>
            <a href="https://www.instagram.com/tempus_luanda/" target="_blank" rel="noopener noreferrer" aria-label="Instagram Tempus">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Zm0 1.8a2.7 2.7 0 0 0-2.7 2.7v9a2.7 2.7 0 0 0 2.7 2.7h9a2.7 2.7 0 0 0 2.7-2.7v-9a2.7 2.7 0 0 0-2.7-2.7h-9Zm4.5 2.7a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 1.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Zm4.7-3a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"/></svg>
            </a>
            <a href="https://www.linkedin.com/company/tempus_luanda/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn Tempus">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.2 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM3.6 9h3.2v11H3.6V9Zm5.3 0H12v1.5h.1A3.5 3.5 0 0 1 15.2 8.8c3.3 0 3.9 2.2 3.9 5V20h-3.2v-5.5c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V20H8.9V9Z"/></svg>
            </a>
          </nav>
        </div>
      </div>
      <div class="wrap footer-bottom">
        <small>© {{ ano }} Tempus Luanda</small>
        <small>Relógios escolhidos para durar.</small>
        <a routerLink="/" fragment="topo">Voltar ao início ↑</a>
      </div>
    </footer>
  `,
})
export class AppShellComponent {
  private readonly router = inject(Router);
  private readonly viewportScroller = inject(ViewportScroller);
  readonly auth = inject(AuthService);
  readonly ano = new Date().getFullYear();

  constructor() {
    this.viewportScroller.setOffset([0, 88]);
  }

  irParaColecao(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const urlAtual = this.router.parseUrl(this.router.url);
    const caminhoAtual = urlAtual.root.children['primary']?.segments.map(segment => segment.path).join('/') ?? '';

    if (caminhoAtual === '' && urlAtual.fragment === 'catalogo') {
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    void this.router.navigate(['/'], { fragment: 'catalogo' });
  }

  async confirmarSaida(): Promise<void> {
    if (confirm('Tens a certeza de que pretendes sair da tua conta?')) {
      await this.auth.logout();
    }
  }
}
