import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { mensagemErro } from '../../core/api-error';
import { EntidadeCatalogo, Relogio } from '../../core/models';
import { TempusApi } from '../../core/tempus-api.service';

type Ordenacao = 'modelo' | 'preco-asc' | 'preco-desc';

@Component({
  selector: 'app-storefront',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main id="topo">
      @if (!paginaColecao) {
      <section class="hero-stage" aria-labelledby="hero-title">
        <div class="hero">
          <div class="hero-text">
            <span class="eyebrow">TEMPUS LUANDA · DESDE 2026</span>
            <h1 id="hero-title">O detalhe<br>muda tudo.</h1>
            <p>Relógios escolhidos para durar. Descobre uma coleção onde o design intemporal encontra a confiança de comprar em Luanda.</p>
            <div class="cta"><a class="btn gold" routerLink="/colecao">Ver coleção <span aria-hidden="true">↘</span></a>
              @if (!auth.user()) { <a class="btn ghost" routerLink="/registar">Criar conta</a> }
              @else if (auth.user()?.perfil === 'cliente') { <a class="btn ghost" routerLink="/conta">Acompanhar pedido</a> }
            </div>
            <div class="hero-proof"><span>Seleção cuidada</span><span>Garantia incluída</span><span>Atendimento em Luanda</span></div>
          </div>
          <div class="clock" role="img" aria-label="Relógio analógico Tempus com a hora atual">
            <svg viewBox="-120 -190 240 380">
              <defs>
                <linearGradient id="strap" x1="0" x2="1">
                  <stop offset="0" stop-color="#292116"/><stop offset=".5" stop-color="#57442a"/><stop offset="1" stop-color="#211a10"/>
                </linearGradient>
                <radialGradient id="dial" cx=".35" cy=".25">
                  <stop offset="0" stop-color="#302819"/><stop offset=".7" stop-color="#11100d"/><stop offset="1" stop-color="#080807"/>
                </radialGradient>
                <linearGradient id="metal" x1="0" x2="1">
                  <stop offset="0" stop-color="#8f6c32"/><stop offset=".45" stop-color="#f0d48a"/><stop offset="1" stop-color="#9b783d"/>
                </linearGradient>
              </defs>
              <path class="strap" d="M-31-82 C-34-112-34-145-27-177 L-21-187 H21 L27-177 C34-145 34-112 31-82Z"/>
              <path class="strap" d="M31 82 C34 112 34 145 27 177 L21 187 H-21 L-27 177 C-34 145-34 112-31 82Z"/>
              <path class="strap-stitch" d="M-23-112V-171 M23-112V-171 M-23 112V171 M23 112V171"/>
              <rect class="buckle" x="-14" y="142" width="28" height="28" rx="4"/>
              <circle r="104" class="case-shadow"/>
              <circle r="99" class="bezel"/>
              <circle r="91" class="bezel-inner"/>
              <circle r="86" class="face"/>
              @for (t of marcadoresHora; track t) { <line x1="0" y1="-80" x2="0" [attr.y2]="t % 5 ? -76 : -70" [attr.transform]="'rotate(' + t * 6 + ')'" [class.major]="!(t % 5)"/> }
              <text y="-46" text-anchor="middle" class="brandtxt">TEMPUS</text>
              <text y="-34" text-anchor="middle" class="dial-caption">LUANDA · 2026</text>
              <text x="58" y="4" text-anchor="middle" class="hour-label">3</text>
              <text x="0" y="65" text-anchor="middle" class="hour-label">6</text>
              <text x="-58" y="4" text-anchor="middle" class="hour-label">9</text>
              <line class="h" y2="-42" [attr.transform]="'rotate(' + anguloHoras() + ')'"/>
              <line class="m" y2="-65" [attr.transform]="'rotate(' + anguloMinutos() + ')'"/>
              <line class="s" y2="-75" y1="13" [attr.transform]="'rotate(' + anguloSegundos() + ')'"/>
              <circle r="5" class="pin"/>
            </svg>
          </div>
        </div>

        <div class="strip" role="region" aria-label="Destaques Tempus">
          <div class="strip-track"><span>Peças selecionadas</span><span>Compras acompanhadas</span><span>Garantia registada</span><span>Atendimento local</span><span>Design intemporal</span><span>Peças selecionadas</span><span>Compras acompanhadas</span><span>Garantia registada</span></div>
          <div class="strip-track" aria-hidden="true"><span>Peças selecionadas</span><span>Compras acompanhadas</span><span>Garantia registada</span><span>Atendimento local</span><span>Design intemporal</span><span>Peças selecionadas</span><span>Compras acompanhadas</span><span>Garantia registada</span></div>
        </div>
      </section>
      }

      <section id="catalogo" class="wrap catalogue">
        <div class="head"><div><span class="eyebrow">{{ paginaColecao ? 'COLEÇÃO COMPLETA' : 'A COLEÇÃO TEMPUS' }}</span><h2>{{ paginaColecao ? 'Todos os relógios.' : 'Encontra o teu tempo.' }}</h2><p>{{ paginaColecao ? 'Explora todos os modelos e escolhe a tua próxima peça.' : 'Peças com carácter para todos os momentos.' }}</p></div><div class="catalog-summary"><button class="cart-button" (click)="carrinho.aberto.set(true)">Carrinho <span>{{ carrinho.quantidade() }}</span></button><span class="result-count">{{ total() }} modelos</span></div></div>
        <div class="catalog-controls">
          <label class="catalog-search"><span aria-hidden="true">⌕</span><input [(ngModel)]="pesquisa" (ngModelChange)="agendarPesquisa()" placeholder="Pesquisar modelo ou referência" aria-label="Pesquisar relógios"></label>
          <select [(ngModel)]="marca" (change)="aplicarFiltros()" aria-label="Filtrar por marca"><option value="">Todas as marcas</option>@for (item of marcas(); track item.id) { <option [value]="item.id">{{ item.nome }}</option> }</select>
          <select [(ngModel)]="categoria" (change)="aplicarFiltros()" aria-label="Filtrar por categoria"><option value="">Todas as categorias</option>@for (item of categorias(); track item.id) { <option [value]="item.id">{{ item.nome }}</option> }</select>
          <select [(ngModel)]="genero" (change)="aplicarFiltros()" aria-label="Filtrar por género"><option value="">Todos os géneros</option><option value="masculino">Masculino</option><option value="feminino">Feminino</option><option value="unissexo">Unissexo</option></select>
          <select [(ngModel)]="movimento" (change)="aplicarFiltros()" aria-label="Filtrar por movimento"><option value="">Todos os movimentos</option><option value="automatico">Automático</option><option value="quartzo">Quartzo</option><option value="mecanico">Mecânico</option><option value="manual">Manual</option><option value="smart">Smart</option></select>
          <div class="price-range"><input type="number" min="0" [(ngModel)]="precoMin" (change)="aplicarFiltros()" placeholder="Preço mín." aria-label="Preço mínimo"><span>—</span><input type="number" min="0" [(ngModel)]="precoMax" (change)="aplicarFiltros()" placeholder="Preço máx." aria-label="Preço máximo"></div>
          <select [(ngModel)]="ordenacao" aria-label="Ordenar relógios"><option value="modelo">Ordenar: nome</option><option value="preco-asc">Preço crescente</option><option value="preco-desc">Preço decrescente</option></select>
          <button class="filter-clear" (click)="limparFiltros()">Limpar filtros</button>
        </div>
        @if (erro()) { <div class="notice error" role="alert">{{ erro() }}</div> }
        @if (sucessoCompra()) { <div class="notice success" role="status">{{ sucessoCompra() }} <a routerLink="/conta">Acompanhar pedido →</a></div> }
        @if (carregando()) { <div class="loading-state"><span class="spinner"></span><p>A carregar a coleção...</p></div> }
        @if (!carregando() && relogios().length === 0 && !erro()) { <div class="empty-state"><h3>Nenhuma peça encontrada</h3><p>Altera a pesquisa ou os filtros e tenta novamente.</p><button class="text-button" (click)="limparFiltros()">Ver toda a coleção</button></div> }
        <div class="grid">
          @for (relogio of ordenados(); track relogio.id) {
            <article class="card">
              <button class="ph" (click)="selecionado.set(relogio)" [attr.aria-label]="'Ver detalhes de ' + relogio.modelo">
                @if (relogio.imagem_url) { <img [src]="relogio.imagem_url" [alt]="relogio.modelo" loading="lazy"> }
                @else { <span class="image-fallback">TEMPUS<small>{{ relogio.referencia }}</small></span> }
                <em>{{ relogio.categoria?.nome || 'Coleção Tempus' }}</em>
              </button>
              <div class="info">
                <small>{{ relogio.marca?.nome || 'Tempus' }} · {{ relogio.tipo_movimento }}</small>
                <h3>{{ relogio.modelo }}</h3>
                <p class="price">{{ dinheiro(relogio.preco) }}</p>
                <button class="link" (click)="selecionado.set(relogio)">Ver detalhes <span>↗</span></button>
              </div>
            </article>
          }
        </div>
        @if (ultimaPagina() > 1) {
          <div class="pagination"><button [disabled]="pagina() <= 1" (click)="mudarPagina(pagina() - 1)">← Anterior</button><span>Página {{ pagina() }} de {{ ultimaPagina() }}</span><button [disabled]="pagina() >= ultimaPagina()" (click)="mudarPagina(pagina() + 1)">Seguinte →</button></div>
        }
        @if (!paginaColecao) { <div class="collection-more"><a class="btn ghost" routerLink="/colecao">Ver coleção completa <span aria-hidden="true">↗</span></a></div> }
      </section>

      @if (!paginaColecao) {
      <section id="video" class="show" aria-labelledby="show-title">
        <div class="wrap showcase-layout">
          <div class="show-copy">
            <span class="eyebrow">01 / A ARTE DE MARCAR PRESENÇA</span>
            <h2 id="show-title">O tempo passa.<br><em>O estilo fica.</em></h2>
            <p>Uma boa peça vai além das horas: revela personalidade, acompanha cada ocasião e permanece contigo. Descobre modelos escolhidos pelo desenho, conforto e qualidade.</p>
            <div class="show-details"><span>DESIGN INTEMPORAL</span><span>ESCOLHA COM CRITÉRIO</span></div>
            <a class="show-link" routerLink="/colecao">Explorar coleção <span aria-hidden="true">↗</span></a>
            <a class="show-feature" routerLink="/colecao" aria-label="Explorar a coleção, destaque Poedagar Flora">
              <img src="img/poedagar-flora.jpg" alt="Relógio feminino Poedagar Flora com mostrador floral" loading="lazy">
              <span class="show-feature-copy"><small>DESTAQUE FEMININO</small><strong>Poedagar Flora</strong><em>Elegância em cada detalhe</em></span>
              <span class="show-feature-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
          <div class="show-visual">
            <video class="show-main-video" src="hero.mp4" [muted]="true" [volume]="0" loop playsinline autoplay aria-label="Coleção Tempus em detalhe"></video>
            <div class="show-caption"><span>TEMPUS LUANDA · 01</span><strong>Detalhes que ficam.</strong></div>
            <div class="show-inset">
              <video src="showcase.mp4" [muted]="true" [volume]="0" loop playsinline autoplay aria-label="Relógio Tempus em utilização"></video>
              <span>EM MOVIMENTO · 02</span>
            </div>
            <span class="show-index" aria-hidden="true">T.</span>
          </div>
        </div>
      </section>

      <section class="wrap steps">
        <div class="steps-heading"><div><span class="eyebrow">SIMPLES E TRANSPARENTE</span><h2>Do catálogo à tua mão.</h2></div><p>Uma experiência clara, do primeiro olhar ao acompanhamento do pedido.</p></div>
        <ol>
          <li><span class="step-number">01</span><b>Escolhe</b><p>Encontra a peça certa na coleção e consulta todos os detalhes.</p><span class="step-arrow" aria-hidden="true">↗</span></li>
          <li><span class="step-number">02</span><b>Reserva</b><p>Inicia sessão e cria o teu pedido de forma simples e segura.</p><span class="step-arrow" aria-hidden="true">↗</span></li>
          <li><span class="step-number">03</span><b>Acompanha</b><p>Segue a validação, o levantamento e a garantia na tua conta.</p><span class="step-arrow" aria-hidden="true">↗</span></li>
        </ol>
      </section>
      }
    </main>

    @if (selecionado(); as relogio) {
      <div class="scrim" (click)="selecionado.set(null)"></div>
      <section class="modal" role="dialog" aria-modal="true" [attr.aria-label]="relogio.modelo">
        <button class="x" (click)="selecionado.set(null)" aria-label="Fechar detalhes">×</button>
        <div class="detail-image">@if (relogio.imagem_url) { <img [src]="relogio.imagem_url" [alt]="relogio.modelo"> } @else { <span class="image-fallback">TEMPUS</span> }</div>
        <div class="detail-copy"><small>{{ relogio.marca?.nome }} · {{ relogio.referencia }}</small><h3>{{ relogio.modelo }}</h3><p class="price">{{ dinheiro(relogio.preco) }}</p>
          <p class="description">{{ relogio.descricao || 'Uma peça escolhida pela qualidade, carácter e atenção ao detalhe.' }}</p>
          <dl class="specs"><div><dt>Categoria</dt><dd>{{ relogio.categoria?.nome || '—' }}</dd></div><div><dt>Movimento</dt><dd>{{ relogio.tipo_movimento }}</dd></div><div><dt>Material da caixa</dt><dd>{{ relogio.material_caixa || '—' }}</dd></div><div><dt>Bracelete</dt><dd>{{ relogio.material_bracelete || '—' }}</dd></div><div><dt>Diâmetro</dt><dd>{{ relogio.diametro_mm ? relogio.diametro_mm + ' mm' : '—' }}</dd></div><div><dt>Resistência à água</dt><dd>{{ relogio.resistencia_agua_m ?? '—' }} m</dd></div><div><dt>Género</dt><dd>{{ relogio.genero }}</dd></div><div><dt>Garantia</dt><dd>{{ relogio.garantia_meses }} meses</dd></div></dl>
          <label class="quantity-picker">Quantidade<input type="number" min="1" [max]="relogio.quantidade_stock" [(ngModel)]="quantidadeSelecionada"></label>
          <button class="btn gold full" [disabled]="relogio.quantidade_stock < 1" (click)="adicionarAoCarrinho(relogio)">Adicionar ao carrinho</button>
          @if (erroCompra()) { <p class="notice error" role="alert">{{ erroCompra() }}</p> }
          <small class="stock">{{ relogio.quantidade_stock }} unidade(s) disponível(is) · Garantia de {{ relogio.garantia_meses }} meses</small>
        </div>
      </section>
    }

    @if (carrinho.aberto()) {
      <div class="scrim" (click)="carrinho.aberto.set(false)"></div>
      <aside class="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrinho de reservas">
        <div class="cart-heading"><div><span class="eyebrow">A TUA SELEÇÃO</span><h2>Carrinho</h2></div><button class="x" (click)="carrinho.aberto.set(false)" aria-label="Fechar carrinho">×</button></div>
        @if (carrinho.linhas().length === 0) { <div class="empty-state"><h3>O carrinho está vazio</h3><p>Adiciona os relógios que queres reservar.</p><button class="text-button" (click)="carrinho.aberto.set(false)">Continuar a explorar</button></div> }
        @else {
          <div class="cart-lines">
            @for (linha of carrinho.linhas(); track linha.relogio.id) {
              <article class="cart-line">
                <div class="cart-thumb">@if (linha.relogio.imagem_url) { <img [src]="linha.relogio.imagem_url" [alt]="linha.relogio.modelo"> } @else { <span>T.</span> }</div>
                <div class="cart-item-copy"><strong>{{ linha.relogio.modelo }}</strong><small>{{ linha.relogio.categoria?.nome || 'Relógio' }} · {{ tipoMovimento(linha.relogio.tipo_movimento) }} · {{ linha.relogio.genero }}</small><span>{{ dinheiro(linha.relogio.preco) }} / unidade</span>
                  <div class="quantity-control"><button (click)="alterarQuantidade(linha.relogio.id, linha.quantidade - 1)" [disabled]="linha.quantidade <= 1" aria-label="Diminuir quantidade">−</button><input type="number" min="1" [max]="linha.relogio.quantidade_stock" [ngModel]="linha.quantidade" (ngModelChange)="carrinho.alterarQuantidade(linha.relogio.id, $event)" aria-label="Quantidade a reservar"><button (click)="alterarQuantidade(linha.relogio.id, linha.quantidade + 1)" [disabled]="linha.quantidade >= linha.relogio.quantidade_stock" aria-label="Aumentar quantidade">+</button></div>
                </div>
                <button class="cart-remove" (click)="carrinho.remover(linha.relogio.id)" aria-label="Remover do carrinho">×</button>
              </article>
            }
          </div>
          <div class="cart-footer"><p><span>Total estimado</span><strong>{{ dinheiro(carrinho.total()) }}</strong></p>
            @if (auth.user()?.perfil === 'cliente') { <button class="btn gold full" [disabled]="aReservar()" (click)="reservarCarrinho()">{{ aReservar() ? 'A reservar...' : 'Reservar seleção' }}</button> }
            @else if (!auth.user()) { <a class="btn gold full" routerLink="/entrar">Entrar para reservar</a> }
            @else { <p class="notice">A reserva está disponível para contas de cliente.</p> }
            @if (erroCompra()) { <p class="notice error" role="alert">{{ erroCompra() }}</p> }
          </div>
        }
      </aside>
    }
  `,
})
export class StorefrontComponent implements OnInit, OnDestroy {
  private readonly api = inject(TempusApi);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  readonly carrinho = inject(CartService);
  readonly paginaColecao = this.router.url.split('?')[0] === '/colecao';
  readonly relogios = signal<Relogio[]>([]);
  readonly marcas = signal<EntidadeCatalogo[]>([]);
  readonly categorias = signal<EntidadeCatalogo[]>([]);
  readonly selecionado = signal<Relogio | null>(null);
  readonly carregando = signal(false);
  readonly erro = signal('');
  readonly erroCompra = signal('');
  readonly sucessoCompra = signal('');
  readonly aReservar = signal(false);
  readonly pagina = signal(1);
  readonly ultimaPagina = signal(1);
  readonly total = signal(0);
  readonly marcadoresHora = Array.from({ length: 60 }, (_, indice) => indice);
  readonly ordenados = computed(() => {
    const relogios = [...this.relogios()];
    if (this.ordenacao === 'preco-asc') return relogios.sort((a, b) => a.preco - b.preco);
    if (this.ordenacao === 'preco-desc') return relogios.sort((a, b) => b.preco - a.preco);
    return relogios.sort((a, b) => a.modelo.localeCompare(b.modelo));
  });
  private readonly agora = signal(new Date());
  private readonly temporizador = setInterval(() => this.agora.set(new Date()), 1000);
  private temporizadorPesquisa: ReturnType<typeof setTimeout> | null = null;
  pesquisa = '';
  marca = '';
  categoria = '';
  movimento = '';
  genero = '';
  quantidadeSelecionada = 1;
  precoMin: number | null = null;
  precoMax: number | null = null;
  ordenacao: Ordenacao = 'modelo';
  anguloSegundos = computed(() => this.agora().getSeconds() * 6);
  anguloMinutos = computed(() => this.agora().getMinutes() * 6 + this.agora().getSeconds() / 10);
  anguloHoras = computed(() => (this.agora().getHours() % 12) * 30 + this.agora().getMinutes() / 2);

  async ngOnInit(): Promise<void> {
    await Promise.all([this.carregarFiltros(), this.aplicarFiltros()]);
  }

  ngOnDestroy(): void {
    clearInterval(this.temporizador);
    if (this.temporizadorPesquisa) clearTimeout(this.temporizadorPesquisa);
  }

  private async carregarFiltros(): Promise<void> {
    try {
      const [marcas, categorias] = await Promise.all([
        this.api.lista<EntidadeCatalogo>('/marcas'),
        this.api.lista<EntidadeCatalogo>('/categorias'),
      ]);
      this.marcas.set(marcas.data);
      this.categorias.set(categorias.data);
    } catch (error) {
      this.erro.set(mensagemErro(error));
    }
  }

  async aplicarFiltros(): Promise<void> {
    if (this.temporizadorPesquisa) {
      clearTimeout(this.temporizadorPesquisa);
      this.temporizadorPesquisa = null;
    }
    this.carregando.set(true);
    this.erro.set('');
    try {
      const resultado = await this.api.lista<Relogio>('/relogios', {
        pesquisa: this.pesquisa.trim() || undefined,
        marca_id: this.marca || undefined,
        categoria_id: this.categoria || undefined,
        tipo_movimento: this.movimento || undefined,
        genero: this.genero || undefined,
        preco_min: this.precoMin ?? undefined,
        preco_max: this.precoMax ?? undefined,
        page: this.pagina(),
        por_pagina: this.paginaColecao ? 12 : 6,
      });
      this.relogios.set(resultado.data);
      this.pagina.set(resultado.meta?.current_page ?? 1);
      this.ultimaPagina.set(resultado.meta?.last_page ?? 1);
      this.total.set(resultado.meta?.total ?? resultado.data.length);
    } catch (error) {
      this.erro.set(mensagemErro(error));
    } finally {
      this.carregando.set(false);
    }
  }

  limparFiltros(): void {
    this.pesquisa = '';
    this.marca = '';
    this.categoria = '';
    this.movimento = '';
    this.genero = '';
    this.precoMin = null;
    this.precoMax = null;
    this.ordenacao = 'modelo';
    this.pagina.set(1);
    void this.aplicarFiltros();
  }

  mudarPagina(pagina: number): void {
    this.pagina.set(pagina);
    void this.aplicarFiltros();
  }

  agendarPesquisa(): void {
    if (this.temporizadorPesquisa) clearTimeout(this.temporizadorPesquisa);
    this.pagina.set(1);
    this.temporizadorPesquisa = setTimeout(() => {
      this.temporizadorPesquisa = null;
      void this.aplicarFiltros();
    }, 350);
  }

  async reservarCarrinho(): Promise<void> {
    if (!this.carrinho.linhas().length || this.aReservar()) return;
    this.aReservar.set(true);
    this.erroCompra.set('');
    this.sucessoCompra.set('');
    try {
      await this.api.post('/compras', {
        itens: this.carrinho.linhas().map(linha => ({ relogio_id: linha.relogio.id, quantidade: linha.quantidade })),
      });
      this.carrinho.limpar();
      this.carrinho.aberto.set(false);
      this.selecionado.set(null);
      this.sucessoCompra.set('Reservas registadas. Podes acompanhar os pedidos na tua conta.');
      await this.aplicarFiltros();
    } catch (error) {
      this.erroCompra.set(mensagemErro(error));
    } finally {
      this.aReservar.set(false);
    }
  }

  adicionarAoCarrinho(relogio: Relogio): void {
    this.erroCompra.set('');
    if (!this.carrinho.adicionar(relogio, Number(this.quantidadeSelecionada))) {
      this.erroCompra.set('A quantidade escolhida ultrapassa o stock disponível.');
      return;
    }
    this.selecionado.set(null);
    this.quantidadeSelecionada = 1;
  }

  alterarQuantidade(id: number, quantidade: number): void {
    this.carrinho.alterarQuantidade(id, quantidade);
  }

  tipoMovimento(tipo: Relogio['tipo_movimento']): string {
    const nomes: Record<Relogio['tipo_movimento'], string> = {
      automatico: 'Automático', quartzo: 'Quartzo', mecanico: 'Mecânico', manual: 'Manual', smart: 'Smart',
    };
    return nomes[tipo];
  }

  dinheiro(valor: number): string {
    return `${new Intl.NumberFormat('pt-PT').format(valor)} Kz`;
  }
}
