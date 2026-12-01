<?php

namespace App\Http\Requests\Catalogo;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ListarRelogiosRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pesquisa' => ['sometimes', 'string', 'max:100'],
            'marca_id' => ['sometimes', 'integer', 'exists:marcas,id'],
            'categoria_id' => ['sometimes', 'integer', 'exists:categorias,id'],
            'tipo_movimento' => ['sometimes', Rule::in(['automatico', 'quartzo', 'manual', 'smart'])],
            'genero' => ['sometimes', Rule::in(['masculino', 'feminino', 'unissexo'])],
            'preco_min' => ['sometimes', 'numeric', 'min:0'],
            'preco_max' => [
                'sometimes',
                'numeric',
                'min:0',
                Rule::when($this->filled('preco_min'), ['gte:preco_min']),
            ],
            'por_pagina' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
