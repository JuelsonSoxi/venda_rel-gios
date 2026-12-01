<?php

namespace App\Http\Requests\Compras;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ListarComprasRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'estado' => ['sometimes', Rule::in(['pendente', 'validada', 'levantada', 'rejeitada', 'cancelada'])],
            'data_de' => ['sometimes', 'date'],
            'data_ate' => ['sometimes', 'date', 'after_or_equal:data_de'],
            'por_pagina' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
