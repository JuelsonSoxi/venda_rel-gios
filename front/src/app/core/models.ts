export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  perfil: 'administrador' | 'cliente';
}

export interface Relogio {
  id: number;
  referencia: string;
  modelo: string;
  descricao: string | null;
  preco: number;
  tipo_movimento: 'automatico' | 'quartzo' | 'mecanico' | 'manual' | 'smart';
  material_caixa: string | null;
  material_bracelete: string | null;
  diametro_mm: number | null;
  resistencia_agua_m: number | null;
  genero: 'masculino' | 'feminino' | 'unissexo';
  cor_mostrador: string | null;
  garantia_meses: number;
  quantidade_stock: number;
  estado: 'disponivel' | 'indisponivel';
  imagem: string | null;
  imagem_url: string | null;
  marca?: { id: number; nome: string };
  categoria?: { id: number; nome: string };
}

export interface Compra {
  id: number;
  utilizador_id: number;
  relogio_id: number;
  quantidade: number;
  valor_total: number;
  estado: 'pendente' | 'validada' | 'levantada' | 'rejeitada' | 'cancelada';
  motivo_rejeicao: string | null;
  numero_serie: string | null;
  inicio_garantia: string | null;
  data_compra: string;
  utilizador?: Usuario;
  relogio?: Relogio;
  fatura?: Fatura;
}

export interface Fatura {
  id: number;
  numero: number;
  data_emissao: string;
  compra?: Compra;
}

export interface EntidadeCatalogo {
  id: number;
  nome: string;
}

export interface ApiLista<T> {
  data: T[];
  meta?: { current_page: number; last_page: number; total: number };
}
