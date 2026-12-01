import { Injectable, computed, signal } from '@angular/core';
import { Relogio } from './models';

export interface LinhaCarrinho {
  relogio: Relogio;
  quantidade: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly linhas = signal<LinhaCarrinho[]>([]);
  readonly aberto = signal(false);
  readonly quantidade = computed(() => this.linhas().reduce((total, linha) => total + linha.quantidade, 0));
  readonly total = computed(() => this.linhas().reduce((total, linha) => total + linha.quantidade * linha.relogio.preco, 0));

  adicionar(relogio: Relogio, quantidade: number): boolean {
    const atual = this.linhas().find(linha => linha.relogio.id === relogio.id)?.quantidade ?? 0;
    if (!Number.isInteger(quantidade) || quantidade < 1 || atual + quantidade > relogio.quantidade_stock) return false;

    this.linhas.update(linhas => linhas.some(linha => linha.relogio.id === relogio.id)
      ? linhas.map(linha => linha.relogio.id === relogio.id
        ? { ...linha, relogio, quantidade: linha.quantidade + quantidade }
        : linha)
      : [...linhas, { relogio, quantidade }]);
    this.aberto.set(true);
    return true;
  }

  alterarQuantidade(id: number, quantidade: number): void {
    if (!Number.isInteger(quantidade)) return;
    this.linhas.update(linhas => linhas
      .map(linha => linha.relogio.id === id
        ? { ...linha, quantidade: Math.max(1, Math.min(quantidade, linha.relogio.quantidade_stock)) }
        : linha));
  }

  remover(id: number): void {
    this.linhas.update(linhas => linhas.filter(linha => linha.relogio.id !== id));
  }

  limpar(): void {
    this.linhas.set([]);
  }
}
