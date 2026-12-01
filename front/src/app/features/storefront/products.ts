import { Injectable, computed, signal } from '@angular/core';

export interface Produto {
  id: string; nome: string; marca: string; preco: number; precoAnterior?: number;
  imagem: string; etiqueta?: string; pulseira: 'Couro' | 'Aço'; especificacoes: string[];
}

export const PRODUTOS: Produto[] = [
  { id: 'p692', nome: 'Poedagar 692 Cronógrafo', marca: 'Poedagar', preco: 17000, precoAnterior: 25000, imagem: 'img/poedagar-692.jpg', etiqueta: 'Promoção', pulseira: 'Couro',
    especificacoes: ['Cronógrafo desportivo', 'Ponteiros luminosos', 'Impermeável 30 m', 'Couro genuíno'] },
  { id: 'azul', nome: 'Poedagar Azul Rosé', marca: 'Poedagar', preco: 18000, imagem: 'img/poedagar-azul.jpg', etiqueta: 'Mais pedido', pulseira: 'Couro',
    especificacoes: ['Movimento de quartzo', 'À prova de água 3ATM', 'Vidro Hardlex', 'Calendário no mostrador'] },
  { id: 'aco', nome: 'Poedagar Aço Clássico', marca: 'Poedagar', preco: 18000, imagem: 'img/poedagar-aco.jpg', pulseira: 'Aço',
    especificacoes: ['Pulseira em aço inoxidável', 'Mostrador preto texturado', 'Movimento de quartzo', 'Data no mostrador'] },
  { id: 'bin', nome: 'Binbond Ouro e Prata', marca: 'Binbond', preco: 18000, imagem: 'img/binbond.jpg', etiqueta: 'Elegante', pulseira: 'Aço',
    especificacoes: ['Dia e data', 'Mostrador com cristais', 'Resistente e durável', 'Movimento de quartzo'] },
  { id: 'dg', nome: 'Dazzling Grafite', marca: 'Dazzling', preco: 16000, imagem: 'img/dazzling-grafite.jpg', pulseira: 'Couro',
    especificacoes: ['Movimento de quartzo', 'Vidro mineral endurecido', 'Caixa em liga metálica', 'Calendário'] },
  { id: 'da', nome: 'Dazzling Areia', marca: 'Dazzling', preco: 16000, imagem: 'img/dazzling-areia.jpg', pulseira: 'Couro',
    especificacoes: ['Movimento de quartzo', 'Vidro mineral endurecido', 'Caixa em liga metálica', 'Calendário'] },
];

export interface LinhaCarrinho { produto: Produto; quantidade: number }

@Injectable({ providedIn: 'root' })
export class Carrinho {
  readonly linhas = signal<LinhaCarrinho[]>([]);
  readonly aberto = signal(false);
  readonly quantidade = computed(() => this.linhas().reduce((total, linha) => total + linha.quantidade, 0));
  readonly total = computed(() => this.linhas().reduce((total, linha) => total + linha.quantidade * linha.produto.preco, 0));

  adicionar(produto: Produto) {
    this.linhas.update(linhas => linhas.some(linha => linha.produto.id === produto.id)
      ? linhas.map(linha => linha.produto.id === produto.id
        ? { ...linha, quantidade: linha.quantidade + 1 }
        : linha)
      : [...linhas, { produto, quantidade: 1 }]);
    this.aberto.set(true);
  }
  alterarQuantidade(id: string, variacao: number) {
    this.linhas.update(linhas => linhas
      .map(linha => linha.produto.id === id
        ? { ...linha, quantidade: linha.quantidade + variacao }
        : linha)
      .filter(linha => linha.quantidade > 0));
  }
  gerarUrlWhatsapp(nome: string, zona: string) {
    const linhas = this.linhas().map(linha => `${linha.quantidade}x ${linha.produto.nome} – ${formatarKwanzas(linha.quantidade * linha.produto.preco)}`).join('\n');
    const mensagem = `Olá MLH Store! Quero encomendar:\n${linhas}\nTotal: ${formatarKwanzas(this.total())}\nNome: ${nome || '-'}\nZona de entrega: ${zona || '-'}`;
    return `https://wa.me/244931993767?text=${encodeURIComponent(mensagem)}`;
  }
}

export const formatarKwanzas = (valor: number) => valor.toLocaleString('pt-PT').replace(/\u00a0/g, '.').replace(/\s/g, '.') + ' Kz';
