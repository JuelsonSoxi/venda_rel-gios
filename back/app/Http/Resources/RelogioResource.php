<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class RelogioResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $caminhoImagem = $this->imagem ? 'relogios/'.$this->imagem : null;

        return [
            'id' => $this->id,
            'referencia' => $this->referencia,
            'modelo' => $this->modelo,
            'descricao' => $this->descricao,
            'preco' => $this->preco,
            'tipo_movimento' => $this->tipo_movimento,
            'material_caixa' => $this->material_caixa,
            'material_bracelete' => $this->material_bracelete,
            'diametro_mm' => $this->diametro_mm,
            'resistencia_agua_m' => $this->resistencia_agua_m,
            'genero' => $this->genero,
            'cor_mostrador' => $this->cor_mostrador,
            'garantia_meses' => $this->garantia_meses,
            'quantidade_stock' => $this->quantidade_stock,
            'estado' => $this->estado,
            'imagem' => $this->imagem,
            'imagem_url' => $caminhoImagem && Storage::disk('public')->exists($caminhoImagem)
                ? $request->getSchemeAndHttpHost().'/storage/'.$caminhoImagem
                : null,
            'marca' => $this->whenLoaded('marca', fn () => new MarcaResource($this->marca)),
            'categoria' => $this->whenLoaded('categoria', fn () => new CategoriaResource($this->categoria)),
        ];
    }
}
