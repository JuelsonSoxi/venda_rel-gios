<?php

namespace App\Http\Requests\Utilizadores;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ListarUsuariosRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pesquisa' => ['sometimes', 'string', 'max:100'],
            'perfil' => ['sometimes', Rule::in(['cliente', 'administrador'])],
            'por_pagina' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
