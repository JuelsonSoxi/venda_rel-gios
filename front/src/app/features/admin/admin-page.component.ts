import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Compra, EntidadeCatalogo, Fatura, Relogio, Usuario } from '../../core/models';
import { mensagemErro } from '../../core/api-error';
import { TempusApi } from '../../core/tempus-api.service';

type Separador = 'visao-geral' | 'relogios' | 'compras' | 'utilizadores' | 'marcas' | 'categorias';

interface RelogioRascunho {
  referencia: string;
  marca_id: number | null;
  categoria_id: number | null;
  modelo: string;
  descricao: string;
  preco: number | null;
  tipo_movimento: Relogio['tipo_movimento'];
  material_caixa: string;
  material_bracelete: string;
  diametro_mm: number | null;
  resistencia_agua_m: number | null;
  genero: Relogio['genero'];
  cor_mostrador: string;
  garantia_meses: number;
  quantidade_stock: number;
  estado: Relogio['estado'];
}

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="admin-shell">
      <aside class="admin-sidebar">
        <a class="admin-brand" href="/"><span class="mono">TEMPUS</span><small>LUANDA · GESTÃO</small></a>
        <span class="sidebar-label">ESPAÇO DE TRABALHO</span>
        <button [class.active]="aba() === 'visao-geral'" (click)="mudarAba('visao-geral')"><span>◫</span> Visão geral</button>
        <button [class.active]="aba() === 'relogios'" (click)="mudarAba('relogios')"><span>◷</span> Relógios</button>
        <button [class.active]="aba() === 'compras'" (click)="mudarAba('compras')"><span>▤</span> Compras <i>{{ pendentes() }}</i></button>
        <span class="sidebar-label">CONFIGURAÇÃO</span>
        <button [class.active]="aba() === 'utilizadores'" (click)="mudarAba('utilizadores')"><span>♙</span> Utilizadores</button>
        <button [class.active]="aba() === 'marcas'" (click)="mudarAba('marcas')"><span>✦</span> Marcas</button>
        <button [class.active]="aba() === 'categorias'" (click)="mudarAba('categorias')"><span>▦</span> Categorias</button>
        <div class="sidebar-bottom"><span class="admin-avatar">{{ iniciais() }}</span><div><b>{{ admin()?.nome }}</b><small>Administrador</small></div></div>
      </aside>

      <section class="admin-main">
        <header class="admin-topbar"><div><span class="eyebrow">TEMPUS / ADMINISTRAÇÃO</span><p>{{ dataHoje() }}</p></div><button class="btn ghost compact" (click)="carregar()">↻ Atualizar dados</button></header>
        <div class="admin-content">
          @if (erro()) { <div class="alert error" role="alert">{{ erro() }}</div> }
          @if (sucesso()) { <div class="alert success" role="status">{{ sucesso() }}</div> }

          @if (aba() === 'visao-geral') {
            <div class="page-title"><div><h1>Visão geral</h1><p>Bem-vindo de volta. Aqui está o resumo da loja.</p></div></div>
            <div class="metric-grid"><article class="metric-card"><span>PEÇAS NO CATÁLOGO</span><strong>{{ totalRelogios() }}</strong><small>Referências registadas</small></article><article class="metric-card"><span>PEDIDOS PENDENTES</span><strong>{{ pendentes() }}</strong><small>Aguardam validação</small></article><article class="metric-card"><span>CLIENTES</span><strong>{{ totalClientes() }}</strong><small>Contas registadas</small></article><article class="metric-card"><span>UNIDADES EM STOCK</span><strong>{{ stockTotal() }}</strong><small>Disponíveis para reserva</small></article></div>
            <div class="admin-panel"><div class="panel-heading"><div><h2>Pedidos recentes</h2><p>Últimas reservas da loja.</p></div><button class="text-button" (click)="mudarAba('compras')">Ver todos ↗</button></div>
              @if (!compras().length) { <div class="empty-admin">Ainda não existem compras.</div> }
              @else { <div class="table-wrap"><table><thead><tr><th>PEDIDO</th><th>CLIENTE</th><th>PEÇA</th><th>VALOR</th><th>ESTADO</th></tr></thead><tbody>@for (compra of compras().slice(0, 5); track compra.id) { <tr><td>#{{ compra.id }}<small>{{ data(compra.data_compra) }}</small></td><td>{{ compra.utilizador?.nome || 'Cliente' }}</td><td>{{ compra.relogio?.modelo }} × {{ compra.quantidade }}</td><td>{{ dinheiro(compra.valor_total) }}</td><td><span class="status-pill" [attr.data-status]="compra.estado">{{ estado(compra.estado) }}</span></td></tr> }</tbody></table></div> }
            </div>
            <div class="admin-panel"><div class="panel-heading"><div><h2>Stock reduzido</h2><p>Peças com 3 ou menos unidades disponíveis.</p></div><button class="text-button" (click)="mudarAba('relogios')">Gerir catálogo ↗</button></div>
              @for (watch of relogios().filter(temPoucoStock).slice(0, 4); track watch.id) { <div class="low-stock-row"><span class="tiny-watch">{{ watch.marca?.nome?.slice(0, 1) || 'T' }}</span><b>{{ watch.modelo }}</b><span>{{ watch.referencia }}</span><strong>{{ watch.quantidade_stock }} unidades</strong></div> }
              @if (!relogios().some(temPoucoStock)) { <p class="empty-admin">Tudo tranquilo: não há peças com stock baixo.</p> }
            </div>
          }

          @if (aba() === 'relogios') {
            <div class="page-title"><div><h1>Catálogo de relógios</h1><p>Cria peças, atualiza os detalhes e acompanha o stock.</p></div><button class="btn gold compact" (click)="novoRelogio()">+ Adicionar relógio</button></div>
            <div class="admin-panel"><div class="table-wrap"><table><thead><tr><th>PEÇA</th><th>REFERÊNCIA</th><th>PREÇO</th><th>STOCK</th><th>ESTADO</th><th></th></tr></thead><tbody>@for (watch of relogios(); track watch.id) { <tr><td><div class="table-product">@if (watch.imagem_url) { <img [src]="watch.imagem_url" [alt]="watch.modelo"> } @else { <span class="tiny-watch">T</span> }<div><b>{{ watch.modelo }}</b><small>{{ watch.marca?.nome }} · {{ watch.categoria?.nome }}</small></div></div></td><td>{{ watch.referencia }}</td><td>{{ dinheiro(watch.preco) }}</td><td><span [class.stock-low]="watch.quantidade_stock < 4">{{ watch.quantidade_stock }}</span></td><td><span class="status-pill" [attr.data-status]="watch.estado">{{ watch.estado === 'disponivel' ? 'Disponível' : 'Indisponível' }}</span></td><td class="row-actions"><button (click)="editarRelogio(watch)">Editar</button><button class="danger-text" (click)="removerRelogio(watch)">Remover</button></td></tr> }</tbody></table></div></div>
            @if (editandoRelogio()) { <div class="modal-backdrop" (click)="fecharEditor()"></div><form class="editor-modal" (ngSubmit)="guardarRelogio()"><button type="button" class="modal-close" (click)="fecharEditor()" aria-label="Fechar">×</button><span class="eyebrow">GESTÃO DE INVENTÁRIO</span><h2>{{ idRelogio() ? 'Editar relógio' : 'Adicionar relógio' }}</h2>
              <div class="form-grid"><label>Referência<input name="referencia" [(ngModel)]="formRelogio.referencia" required maxlength="50"></label><label>Modelo<input name="modelo" [(ngModel)]="formRelogio.modelo" required maxlength="100"></label><label>Marca<select name="marca_id" [(ngModel)]="formRelogio.marca_id" required><option [ngValue]="null">Selecionar marca</option>@for (marca of marcas(); track marca.id) { <option [ngValue]="marca.id">{{ marca.nome }}</option> }</select></label><label>Categoria<select name="categoria_id" [(ngModel)]="formRelogio.categoria_id" required><option [ngValue]="null">Selecionar categoria</option>@for (categoria of categorias(); track categoria.id) { <option [ngValue]="categoria.id">{{ categoria.nome }}</option> }</select></label><label>Preço (Kz)<input name="preco" type="number" min="1" [(ngModel)]="formRelogio.preco" required></label><label>Movimento<select name="tipo_movimento" [(ngModel)]="formRelogio.tipo_movimento"><option value="automatico">Automático</option><option value="quartzo">Quartzo</option><option value="manual">Manual</option><option value="smart">Smart</option></select></label><label>Material da caixa<input name="material_caixa" [(ngModel)]="formRelogio.material_caixa"></label><label>Material da bracelete<input name="material_bracelete" [(ngModel)]="formRelogio.material_bracelete"></label><label>Diâmetro (mm)<input name="diametro_mm" type="number" min="1" [(ngModel)]="formRelogio.diametro_mm"></label><label>Resistência à água (m)<input name="resistencia_agua_m" type="number" min="0" [(ngModel)]="formRelogio.resistencia_agua_m"></label><label>Género<select name="genero" [(ngModel)]="formRelogio.genero"><option value="masculino">Masculino</option><option value="feminino">Feminino</option><option value="unissexo">Unissexo</option></select></label><label>Cor do mostrador<input name="cor_mostrador" [(ngModel)]="formRelogio.cor_mostrador"></label><label>Garantia (meses)<input name="garantia_meses" type="number" min="0" [(ngModel)]="formRelogio.garantia_meses" required></label><label>Stock<input name="quantidade_stock" type="number" min="0" [(ngModel)]="formRelogio.quantidade_stock" required></label><label>Estado<select name="estado" [(ngModel)]="formRelogio.estado"><option value="disponivel">Disponível</option><option value="indisponivel">Indisponível</option></select></label><label class="wide-field">Descrição<textarea name="descricao" [(ngModel)]="formRelogio.descricao" rows="3"></textarea></label><label class="wide-field file-field">Imagem {{ idRelogio() ? '(opcional para edição)' : '(obrigatória)' }}<input type="file" accept="image/jpeg,image/png,image/webp" (change)="selecionarImagem($event)" [required]="!idRelogio()"></label></div>
              <div class="editor-actions"><button type="button" class="btn ghost" (click)="fecharEditor()">Cancelar</button><button class="btn gold" [disabled]="aGuardar()">{{ aGuardar() ? 'A guardar...' : 'Guardar relógio' }}</button></div>
            </form> }
          }

          @if (aba() === 'compras') {
            <div class="page-title"><div><h1>Gestão de compras</h1><p>Valida os pedidos e regista o levantamento das peças.</p></div></div>
            <div class="filter-panel admin-filters"><select [(ngModel)]="estadoFiltro" (change)="carregarCompras()"><option value="">Todos os estados</option><option value="pendente">Pendente</option><option value="validada">Validada</option><option value="levantada">Levantada</option><option value="rejeitada">Rejeitada</option><option value="cancelada">Cancelada</option></select><label>De <input type="date" [(ngModel)]="dataDe" (change)="carregarCompras()"></label><label>Até <input type="date" [(ngModel)]="dataAte" (change)="carregarCompras()"></label><button class="filter-reset" (click)="limparFiltroCompras()">Limpar</button></div>
            <div class="admin-panel"><div class="table-wrap"><table><thead><tr><th>PEDIDO</th><th>CLIENTE</th><th>RELÓGIO</th><th>DATA</th><th>VALOR</th><th>ESTADO</th><th>ACÇÕES</th></tr></thead><tbody>@for (compra of compras(); track compra.id) { <tr><td>#{{ compra.id }}</td><td>{{ compra.utilizador?.nome }}<small>{{ compra.utilizador?.email }}</small></td><td>{{ compra.relogio?.modelo }} × {{ compra.quantidade }}</td><td>{{ data(compra.data_compra) }}</td><td>{{ dinheiro(compra.valor_total) }}</td><td><span class="status-pill" [attr.data-status]="compra.estado">{{ estado(compra.estado) }}</span></td><td class="purchase-actions">
              @if (compra.estado === 'pendente') { <button class="action-button" (click)="acaoCompra(compra, 'validar')">Validar</button><button class="danger-text" (click)="mostrarRejeicao(compra)">Rejeitar</button>@if (compraRejeicao() === compra.id) { <div class="inline-editor"><input [name]="'motivo-' + compra.id" [(ngModel)]="motivoRejeicao" placeholder="Motivo da rejeição"><button (click)="rejeitar(compra)">Confirmar rejeição</button></div> } }
              @if (compra.estado === 'validada') { <button class="action-button" (click)="compraSelecionada.set(compra.id)">Registar levantamento</button>@if (compraSelecionada() === compra.id) { <div class="inline-editor"><input [name]="'serie-' + compra.id" [(ngModel)]="numeroSerie" placeholder="Número de série" required><input [name]="'garantia-' + compra.id" [(ngModel)]="inicioGarantia" type="date" aria-label="Início da garantia"><button (click)="levantar(compra)">Confirmar</button></div> } }
              @if ((compra.estado === 'validada' || compra.estado === 'levantada') && !compra.fatura) { <button class="text-button" (click)="emitirFatura(compra)">Emitir fatura</button> }
              @if (compra.fatura) { <span class="invoice-issued">Fatura #{{ compra.fatura.numero }}</span> }
            </td></tr> }</tbody></table></div>@if (!compras().length) { <div class="empty-admin">Não existem compras para estes filtros.</div> }</div>
          }

          @if (aba() === 'utilizadores') {
            <div class="page-title"><div><h1>Utilizadores</h1><p>Contas de cliente e administração.</p></div><button class="btn gold compact" (click)="novoUtilizador()">+ Adicionar utilizador</button></div>
            <div class="admin-panel"><div class="table-wrap"><table><thead><tr><th>NOME</th><th>EMAIL</th><th>TELEFONE</th><th>PERFIL</th><th></th></tr></thead><tbody>@for (utilizador of utilizadores(); track utilizador.id) { <tr><td>{{ utilizador.nome }}</td><td>{{ utilizador.email }}</td><td>{{ utilizador.telefone || '—' }}</td><td><span class="status-pill" [attr.data-status]="utilizador.perfil">{{ utilizador.perfil }}</span></td><td class="row-actions"><button (click)="editarUtilizador(utilizador)">Editar</button>@if (utilizador.id !== admin()?.id) { <button class="danger-text" (click)="removerUtilizador(utilizador)">Remover</button> }</td></tr> }</tbody></table></div></div>
            @if (criarUtilizador()) { <div class="modal-backdrop" (click)="criarUtilizador.set(false)"></div><form class="small-modal" (ngSubmit)="guardarUtilizador()"><button type="button" class="modal-close" (click)="criarUtilizador.set(false)">×</button><span class="eyebrow">{{ idUtilizador() ? 'EDITAR CONTA' : 'NOVA CONTA' }}</span><h2>{{ idUtilizador() ? 'Editar utilizador' : 'Adicionar utilizador' }}</h2><label>Nome<input name="novo-nome" [(ngModel)]="novoNome" required></label><label>Email<input name="novo-email" [(ngModel)]="novoEmail" type="email" required></label><label>Telefone<input name="novo-telefone" [(ngModel)]="novoTelefone"></label><label>Palavra-passe {{ idUtilizador() ? '(opcional)' : 'temporária' }}<input name="nova-password" [(ngModel)]="novaPassword" type="password" minlength="8" [required]="!idUtilizador()"></label><label>Perfil<select name="novo-perfil" [(ngModel)]="novoPerfil"><option value="cliente">Cliente</option><option value="administrador">Administrador</option></select></label><button class="btn gold full" [disabled]="aGuardar()">{{ idUtilizador() ? 'Guardar alterações' : 'Criar utilizador' }}</button></form> }
          }

          @if (aba() === 'marcas' || aba() === 'categorias') {
            <div class="page-title"><div><h1>{{ aba() === 'marcas' ? 'Marcas' : 'Categorias' }}</h1><p>Organiza as peças e mantém o catálogo consistente.</p></div></div>
            <form class="quick-create" (ngSubmit)="criarEntidade()"><label>{{ aba() === 'marcas' ? 'Nome da marca' : 'Nome da categoria' }}<input name="nome-entidade" [(ngModel)]="nomeEntidade" required maxlength="80" [placeholder]="aba() === 'marcas' ? 'Ex.: Seiko' : 'Ex.: Clássicos'"></label><button class="btn gold compact" [disabled]="aGuardar()">{{ entidadeEmEdicao() ? 'Guardar' : 'Adicionar' }}</button>@if (entidadeEmEdicao()) { <button type="button" class="btn ghost compact" (click)="cancelarEdicaoEntidade()">Cancelar</button> }</form>
            <div class="entity-grid">@for (entidade of (aba() === 'marcas' ? marcas() : categorias()); track entidade.id) { <article class="entity-card"><span class="entity-icon">{{ aba() === 'marcas' ? '✦' : '▦' }}</span><div><b>{{ entidade.nome }}</b><small>ID {{ entidade.id }}</small></div><button (click)="editarEntidade(entidade)">Editar</button><button class="danger-text" (click)="removerEntidade(entidade)">Remover</button></article> }</div>
          }
        </div>
      </section>
    </main>
  `,
})
export class AdminPageComponent implements OnInit {
  private readonly api = inject(TempusApi);
  readonly admin = signal<Usuario | null>(null);
  readonly aba = signal<Separador>('visao-geral');
  readonly relogios = signal<Relogio[]>([]);
  readonly compras = signal<Compra[]>([]);
  readonly faturas = signal<Fatura[]>([]);
  readonly utilizadores = signal<Usuario[]>([]);
  readonly marcas = signal<EntidadeCatalogo[]>([]);
  readonly categorias = signal<EntidadeCatalogo[]>([]);
  readonly erro = signal('');
  readonly sucesso = signal('');
  readonly aGuardar = signal(false);
  readonly editandoRelogio = signal(false);
  readonly idRelogio = signal<number | null>(null);
  readonly criarUtilizador = signal(false);
  readonly idUtilizador = signal<number | null>(null);
  readonly entidadeEmEdicao = signal<number | null>(null);
  readonly compraSelecionada = signal<number | null>(null);
  readonly compraRejeicao = signal<number | null>(null);
  readonly pendentes = signal(0);
  readonly totalRelogios = signal(0);
  readonly totalClientes = signal(0);
  readonly stockTotal = signal(0);
  estadoFiltro = '';
  dataDe = '';
  dataAte = '';
  numeroSerie = '';
  motivoRejeicao = '';
  inicioGarantia = new Date().toISOString().slice(0, 10);
  nomeEntidade = '';
  novoNome = '';
  novoEmail = '';
  novoTelefone = '';
  novaPassword = '';
  novoPerfil: Usuario['perfil'] = 'cliente';
  private imagem: File | null = null;
  formRelogio: RelogioRascunho = this.novoRascunho();

  async ngOnInit(): Promise<void> {
    const raw = localStorage.getItem('tempus.sessao');
    if (raw) this.admin.set((JSON.parse(raw) as { utilizador: Usuario }).utilizador);
    await this.carregar();
  }

  async carregar(): Promise<void> {
    this.erro.set('');
    await Promise.all([this.carregarRelogios(), this.carregarCompras(), this.carregarEntidades(), this.carregarUtilizadores()]);
  }

  async carregarRelogios(): Promise<void> {
    try {
      const resultado = await this.api.lista<Relogio>('/gestao/relogios', { por_pagina: 100 });
      this.relogios.set(resultado.data);
      this.totalRelogios.set(resultado.meta?.total ?? resultado.data.length);
      this.stockTotal.set(resultado.data.reduce((total, item) => total + item.quantidade_stock, 0));
    } catch (error) { this.erro.set(mensagemErro(error)); }
  }

  async carregarCompras(): Promise<void> {
    try {
      const [resultado, faturas] = await Promise.all([
        this.api.lista<Compra>('/compras', { por_pagina: 100, estado: this.estadoFiltro || undefined, data_de: this.dataDe || undefined, data_ate: this.dataAte || undefined }),
        this.api.lista<Fatura>('/faturas'),
      ]);
      this.faturas.set(faturas.data);
      const porCompra = new Map(faturas.data.flatMap(fatura => fatura.compra ? [[fatura.compra.id, fatura] as const] : []));
      const compras = resultado.data.map(compra => ({ ...compra, fatura: porCompra.get(compra.id) }));
      this.compras.set(compras);
      this.pendentes.set(compras.filter(item => item.estado === 'pendente').length);
    } catch (error) { this.erro.set(mensagemErro(error)); }
  }

  private async carregarEntidades(): Promise<void> {
    try {
      const [marcas, categorias] = await Promise.all([this.api.lista<EntidadeCatalogo>('/marcas'), this.api.lista<EntidadeCatalogo>('/categorias')]);
      this.marcas.set(marcas.data);
      this.categorias.set(categorias.data);
    } catch (error) { this.erro.set(mensagemErro(error)); }
  }

  private async carregarUtilizadores(): Promise<void> {
    try {
      const resultado = await this.api.lista<Usuario>('/usuarios', { por_pagina: 100 });
      this.utilizadores.set(resultado.data);
      this.totalClientes.set(resultado.data.filter(item => item.perfil === 'cliente').length);
    } catch (error) { this.erro.set(mensagemErro(error)); }
  }

  mudarAba(aba: Separador): void {
    this.aba.set(aba);
    this.erro.set('');
    this.sucesso.set('');
    this.cancelarEdicaoEntidade();
  }

  novoRelogio(): void {
    this.idRelogio.set(null);
    this.formRelogio = this.novoRascunho();
    this.imagem = null;
    this.editandoRelogio.set(true);
  }

  editarRelogio(watch: Relogio): void {
    this.idRelogio.set(watch.id);
    this.formRelogio = {
      referencia: watch.referencia, marca_id: watch.marca?.id ?? null, categoria_id: watch.categoria?.id ?? null,
      modelo: watch.modelo, descricao: watch.descricao || '', preco: watch.preco, tipo_movimento: watch.tipo_movimento,
      material_caixa: watch.material_caixa || '', material_bracelete: watch.material_bracelete || '',
      diametro_mm: watch.diametro_mm, resistencia_agua_m: watch.resistencia_agua_m, genero: watch.genero,
      cor_mostrador: watch.cor_mostrador || '', garantia_meses: watch.garantia_meses,
      quantidade_stock: watch.quantidade_stock, estado: watch.estado,
    };
    this.imagem = null;
    this.editandoRelogio.set(true);
  }

  fecharEditor(): void { this.editandoRelogio.set(false); }

  selecionarImagem(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.imagem = file ?? null;
  }

  async guardarRelogio(): Promise<void> {
    const imagem = this.imagem;
    if (!this.idRelogio() && !imagem) { this.erro.set('Seleciona uma imagem para o relógio.'); return; }
    this.aGuardar.set(true);
    this.erro.set('');
    try {
      const dados = { ...this.formRelogio, marca_id: Number(this.formRelogio.marca_id), categoria_id: Number(this.formRelogio.categoria_id) };
      if (this.idRelogio() && imagem) {
        const formData = this.formularioRelogio(dados);
        formData.append('_method', 'PATCH');
        formData.append('imagem', imagem);
        await this.api.post(`/relogios/${this.idRelogio()}`, formData);
      } else if (this.idRelogio()) {
        await this.api.patch(`/relogios/${this.idRelogio()}`, dados);
      } else {
        if (!imagem) throw new Error('Seleciona uma imagem para o relógio.');
        const formData = this.formularioRelogio(dados);
        formData.append('imagem', imagem);
        await this.api.post('/relogios', formData);
      }
      this.editandoRelogio.set(false);
      this.sucesso.set('Relógio guardado com sucesso.');
      await this.carregarRelogios();
    } catch (error) { this.erro.set(mensagemErro(error)); }
    finally { this.aGuardar.set(false); }
  }

  private formularioRelogio(dados: RelogioRascunho & { marca_id: number; categoria_id: number }): FormData {
    const formData = new FormData();
    Object.entries(dados).forEach(([key, value]) => formData.append(key, value === null ? '' : String(value)));
    return formData;
  }

  async removerRelogio(watch: Relogio): Promise<void> {
    if (!confirm(`Remover ${watch.modelo}? Peças ligadas a compras serão marcadas como indisponíveis.`)) return;
    try { await this.api.delete(`/relogios/${watch.id}`); this.sucesso.set('Catálogo atualizado.'); await this.carregarRelogios(); }
    catch (error) { this.erro.set(mensagemErro(error)); }
  }

  async acaoCompra(compra: Compra, acao: 'validar'): Promise<void> {
    try { await this.api.post(`/compras/${compra.id}/${acao}`, {}); this.sucesso.set(`Pedido #${compra.id} validado.`); await this.carregarCompras(); }
    catch (error) { this.erro.set(mensagemErro(error)); }
  }

  mostrarRejeicao(compra: Compra): void {
    this.compraRejeicao.set(compra.id);
    this.motivoRejeicao = '';
  }

  async rejeitar(compra: Compra): Promise<void> {
    if (!this.motivoRejeicao.trim()) { this.erro.set('Indica o motivo da rejeição.'); return; }
    try { await this.api.post(`/compras/${compra.id}/rejeitar`, { motivo_rejeicao: this.motivoRejeicao.trim() }); this.compraRejeicao.set(null); this.sucesso.set('Pedido rejeitado e stock atualizado.'); await this.carregarCompras(); }
    catch (error) { this.erro.set(mensagemErro(error)); }
  }

  async levantar(compra: Compra): Promise<void> {
    if (!this.numeroSerie.trim() || !this.inicioGarantia) { this.erro.set('Preenche o número de série e a data de início da garantia.'); return; }
    try {
      await this.api.post(`/compras/${compra.id}/levantar`, { numero_serie: this.numeroSerie.trim(), inicio_garantia: this.inicioGarantia });
      this.compraSelecionada.set(null); this.numeroSerie = ''; this.sucesso.set('Levantamento registado.'); await this.carregarCompras();
    } catch (error) { this.erro.set(mensagemErro(error)); }
  }

  async emitirFatura(compra: Compra): Promise<void> {
    try { await this.api.post(`/compras/${compra.id}/fatura`, {}); this.sucesso.set(`Fatura emitida para o pedido #${compra.id}.`); await this.carregarCompras(); }
    catch (error) { this.erro.set(mensagemErro(error)); }
  }

  novoUtilizador(): void { this.idUtilizador.set(null); this.novoNome = ''; this.novoEmail = ''; this.novoTelefone = ''; this.novaPassword = ''; this.novoPerfil = 'cliente'; this.criarUtilizador.set(true); }

  editarUtilizador(utilizador: Usuario): void {
    this.idUtilizador.set(utilizador.id);
    this.novoNome = utilizador.nome;
    this.novoEmail = utilizador.email;
    this.novoTelefone = utilizador.telefone || '';
    this.novaPassword = '';
    this.novoPerfil = utilizador.perfil;
    this.criarUtilizador.set(true);
  }

  async guardarUtilizador(): Promise<void> {
    this.aGuardar.set(true);
    try {
      const dados = { nome: this.novoNome, email: this.novoEmail, telefone: this.novoTelefone || null, password: this.novaPassword, perfil: this.novoPerfil };
      if (this.idUtilizador()) await this.api.patch(`/usuarios/${this.idUtilizador()}`, dados);
      else await this.api.post('/usuarios', dados);
      this.criarUtilizador.set(false); this.sucesso.set('Utilizador guardado com sucesso.'); await this.carregarUtilizadores();
    } catch (error) { this.erro.set(mensagemErro(error)); }
    finally { this.aGuardar.set(false); }
  }

  async removerUtilizador(utilizador: Usuario): Promise<void> {
    if (!confirm(`Remover a conta de ${utilizador.nome}?`)) return;
    try { await this.api.delete(`/usuarios/${utilizador.id}`); this.sucesso.set('Utilizador removido.'); await this.carregarUtilizadores(); }
    catch (error) { this.erro.set(mensagemErro(error)); }
  }

  async criarEntidade(): Promise<void> {
    const rota = this.aba() === 'marcas' ? '/marcas' : '/categorias';
    try {
      if (this.entidadeEmEdicao()) await this.api.patch(`${rota}/${this.entidadeEmEdicao()}`, { nome: this.nomeEntidade.trim() });
      else await this.api.post(rota, { nome: this.nomeEntidade.trim() });
      this.nomeEntidade = '';
      this.entidadeEmEdicao.set(null);
      this.sucesso.set('Registo guardado com sucesso.');
      await this.carregarEntidades();
    }
    catch (error) { this.erro.set(mensagemErro(error)); }
  }

  editarEntidade(entidade: EntidadeCatalogo): void {
    this.entidadeEmEdicao.set(entidade.id);
    this.nomeEntidade = entidade.nome;
  }

  cancelarEdicaoEntidade(): void {
    this.entidadeEmEdicao.set(null);
    this.nomeEntidade = '';
  }

  async removerEntidade(entidade: EntidadeCatalogo): Promise<void> {
    const recurso = this.aba() === 'marcas' ? 'marcas' : 'categorias';
    if (!confirm(`Remover ${entidade.nome}?`)) return;
    try { await this.api.delete(`/${recurso}/${entidade.id}`); this.sucesso.set('Registo removido.'); await this.carregarEntidades(); }
    catch (error) { this.erro.set(mensagemErro(error)); }
  }

  limparFiltroCompras(): void { this.estadoFiltro = ''; this.dataDe = ''; this.dataAte = ''; void this.carregarCompras(); }
  temPoucoStock(watch: Relogio): boolean { return watch.quantidade_stock <= 3; }
  iniciais(): string { return (this.admin()?.nome || 'A').split(' ').map(value => value[0]).slice(0, 2).join('').toUpperCase(); }
  dataHoje(): string { return new Intl.DateTimeFormat('pt-PT', { dateStyle: 'full' }).format(new Date()); }
  data(valor: string): string { return new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium' }).format(new Date(valor)); }
  dinheiro(valor: number): string { return `${new Intl.NumberFormat('pt-PT').format(valor)} Kz`; }
  estado(valor: Compra['estado']): string { return ({ pendente: 'Pendente', validada: 'Validada', levantada: 'Levantada', rejeitada: 'Rejeitada', cancelada: 'Cancelada' })[valor]; }

  private novoRascunho(): RelogioRascunho {
    return { referencia: '', marca_id: null, categoria_id: null, modelo: '', descricao: '', preco: null, tipo_movimento: 'quartzo', material_caixa: '', material_bracelete: '', diametro_mm: null, resistencia_agua_m: null, genero: 'unissexo', cor_mostrador: '', garantia_meses: 12, quantidade_stock: 0, estado: 'disponivel' };
  }
}
