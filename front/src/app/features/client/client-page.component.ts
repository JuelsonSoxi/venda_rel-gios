import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Compra, Fatura, Usuario } from '../../core/models';
import { mensagemErro } from '../../core/api-error';
import { TempusApi } from '../../core/tempus-api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="dashboard wrap">
      <div class="dashboard-heading"><div><span class="eyebrow">ESPAÇO DO CLIENTE</span><h1>Olá, {{ auth.user()?.nome?.split(' ')?.[0] }}.</h1><p>Acompanha os teus pedidos e a informação de garantia.</p></div><a class="btn ghost" routerLink="/" fragment="catalogo">Explorar coleção ↗</a></div>
      @if (erro()) { <div class="alert error" role="alert">{{ erro() }}</div> }
      <div class="client-layout">
        <aside class="account-menu"><button [class.active]="separador() === 'pedidos'" (click)="separador.set('pedidos')">Os meus pedidos <span>{{ compras().length }}</span></button><button [class.active]="separador() === 'faturas'" (click)="separador.set('faturas')">Faturas <span>{{ faturas().length }}</span></button><button [class.active]="separador() === 'perfil'" (click)="separador.set('perfil')">Dados pessoais</button></aside>
        <section class="account-content">
          @if (separador() === 'pedidos') {
            <div class="content-title"><div><h2>Os meus pedidos</h2><p>O estado de cada reserva, atualizado pela equipa Tempus.</p></div><button class="text-button" (click)="carregar()">↻ Atualizar</button></div>
            @if (carregando()) { <div class="loading-state"><span class="spinner"></span><p>A carregar os teus pedidos...</p></div> }
            @else if (compras().length === 0) { <div class="empty-state"><span>◷</span><h3>Ainda não tens pedidos</h3><p>As peças que reservares vão aparecer aqui.</p><a class="text-button" routerLink="/" fragment="catalogo">Ver coleção ↗</a></div> }
            @else { <div class="order-list">@for (compra of compras(); track compra.id) {
              <article class="order-card"><div class="order-thumb">@if (compra.relogio?.imagem_url) { <img [src]="compra.relogio?.imagem_url" [alt]="compra.relogio?.modelo"> } @else { <span>T.</span> }</div><div class="order-main"><div class="order-overline"><span>Pedido #{{ compra.id }}</span><span class="status-pill" [attr.data-status]="compra.estado">{{ estado(compra.estado) }}</span></div><h3>{{ compra.relogio?.modelo || 'Relógio' }}</h3><p>{{ data(compra.data_compra) }} · {{ compra.relogio?.marca?.nome }} · Quantidade: {{ compra.quantidade }}</p>@if (compra.motivo_rejeicao) { <p class="rejection-note">Motivo: {{ compra.motivo_rejeicao }}</p> }@if (compra.numero_serie) { <p>N.º de série {{ compra.numero_serie }} · Garantia desde {{ compra.inicio_garantia }}</p> }</div><div class="order-value"><strong>{{ dinheiro(compra.valor_total) }}</strong>@if (compra.estado === 'pendente') { <button class="text-button danger-text" (click)="cancelar(compra)">Cancelar pedido</button> }</div></article>
            }</div> }
          }
          @if (separador() === 'faturas') {
            <div class="content-title"><div><h2>As minhas faturas</h2><p>Documentos das compras confirmadas.</p></div></div>
            @if (!faturas().length) { <div class="empty-state"><span>▤</span><h3>Sem faturas disponíveis</h3><p>As faturas emitidas pela equipa vão ficar guardadas aqui.</p></div> }
            @else { <div class="invoice-list">@for (fatura of faturas(); track fatura.id) {
              <article class="invoice-card"><div class="invoice-symbol">T.</div><div><span class="eyebrow">FATURA N.º {{ fatura.numero }}</span><h3>{{ fatura.compra?.relogio?.modelo || 'Compra Tempus' }}</h3><p>Emitida em {{ data(fatura.data_emissao) }}</p></div><div class="invoice-actions"><strong>{{ dinheiro(fatura.compra?.valor_total || 0) }}</strong><button class="text-button" (click)="imprimir()">Imprimir / PDF ↗</button></div></article>
            }</div> }
          }
          @if (separador() === 'perfil') {
            <div class="content-title"><div><h2>Dados pessoais</h2><p>Utilizados para gerir os teus pedidos e faturas.</p></div></div>
            <form class="profile-form" (ngSubmit)="guardarPerfil()"><label>Nome<input name="nome" [(ngModel)]="nome" required maxlength="100"></label><label>Email<input name="email" [(ngModel)]="email" type="email" required></label><label>Telefone<input name="telefone" [(ngModel)]="telefone"></label><label>Nova palavra-passe <span class="optional">(deixa em branco para manter)</span><input name="password" [(ngModel)]="password" type="password" minlength="8" autocomplete="new-password"></label><button class="btn gold" [disabled]="aGuardar()">{{ aGuardar() ? 'A guardar...' : 'Guardar alterações' }}</button></form>
          }
        </section>
      </div>
    </main>
  `,
})
export class ClientPageComponent implements OnInit {
  private readonly api = inject(TempusApi);
  readonly auth = inject(AuthService);
  readonly compras = signal<Compra[]>([]);
  readonly faturas = signal<Fatura[]>([]);
  readonly separador = signal<'pedidos' | 'faturas' | 'perfil'>('pedidos');
  readonly carregando = signal(false);
  readonly aGuardar = signal(false);
  readonly erro = signal('');
  nome = this.auth.user()?.nome ?? '';
  email = this.auth.user()?.email ?? '';
  telefone = this.auth.user()?.telefone ?? '';
  password = '';

  async ngOnInit(): Promise<void> {
    await this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando.set(true);
    this.erro.set('');
    try {
      const [compras, faturas] = await Promise.all([
        this.api.lista<Compra>('/compras', { por_pagina: 100 }),
        this.api.lista<Fatura>('/faturas'),
      ]);
      this.compras.set(compras.data);
      this.faturas.set(faturas.data);
    } catch (error) {
      this.erro.set(mensagemErro(error));
    } finally {
      this.carregando.set(false);
    }
  }

  async cancelar(compra: Compra): Promise<void> {
    if (!confirm(`Queres cancelar o pedido #${compra.id}?`)) return;
    this.erro.set('');
    try {
      await this.api.post(`/compras/${compra.id}/cancelar`, {});
      await this.carregar();
    } catch (error) {
      this.erro.set(mensagemErro(error));
    }
  }

  async guardarPerfil(): Promise<void> {
    this.aGuardar.set(true);
    this.erro.set('');
    try {
      const dados: Record<string, string> = { nome: this.nome.trim(), email: this.email.trim(), telefone: this.telefone.trim() };
      if (this.password) dados['password'] = this.password;
      const resposta = await this.api.patch<{ data: Usuario }>('/autenticacao/perfil', dados);
      const atual = resposta.data;
      localStorage.setItem('tempus.sessao', JSON.stringify({ token: this.auth.token(), utilizador: atual }));
      this.auth.user.set(atual);
      this.password = '';
    } catch (error) {
      this.erro.set(mensagemErro(error));
    } finally {
      this.aGuardar.set(false);
    }
  }

  imprimir(): void {
    window.print();
  }

  dinheiro(valor: number): string {
    return `${new Intl.NumberFormat('pt-PT').format(valor)} Kz`;
  }

  data(valor: string): string {
    return new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium' }).format(new Date(valor));
  }

  estado(valor: Compra['estado']): string {
    const estados: Record<Compra['estado'], string> = { pendente: 'Pendente', validada: 'Validada', levantada: 'Levantada', rejeitada: 'Rejeitada', cancelada: 'Cancelada' };
    return estados[valor];
  }
}
