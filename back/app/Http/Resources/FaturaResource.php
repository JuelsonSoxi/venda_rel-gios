<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FaturaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'numero' => $this->numero,
            'data_emissao' => $this->data_emissao?->toDateString(),
            'compra' => $this->whenLoaded('compra', fn () => new CompraResource($this->compra)),
        ];
    }
}
