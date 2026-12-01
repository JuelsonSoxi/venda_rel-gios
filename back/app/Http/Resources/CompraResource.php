<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompraResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'utilizador_id' => $this->utilizador_id,
            'relogio_id' => $this->relogio_id,
            'quantidade' => $this->quantidade,
            'valor_total' => $this->valor_total,
            'estado' => $this->estado,
            'motivo_rejeicao' => $this->motivo_rejeicao,
            'numero_serie' => $this->numero_serie,
            'inicio_garantia' => $this->inicio_garantia?->toDateString(),
            'data_compra' => $this->data_compra?->toISOString(),
            'utilizador' => $this->whenLoaded('utilizador', fn () => new UsuarioResource($this->utilizador)),
            'relogio' => $this->whenLoaded('relogio', fn () => new RelogioResource($this->relogio)),
            'fatura' => $this->whenLoaded('fatura', fn () => new FaturaResource($this->fatura)),
        ];
    }
}
