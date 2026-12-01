<?php

namespace App\Http\Requests\Compras;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LevantarCompraRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'numero_serie' => ['required', 'string', 'max:60', Rule::unique('compras', 'numero_serie')],
            'inicio_garantia' => ['required', 'date'],
        ];
    }
}
