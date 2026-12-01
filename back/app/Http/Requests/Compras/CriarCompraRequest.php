<?php

namespace App\Http\Requests\Compras;

use Illuminate\Foundation\Http\FormRequest;

class CriarCompraRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'relogio_id' => ['required_without:itens', 'integer', 'exists:relogios,id'],
            'quantidade' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'itens' => ['required_without:relogio_id', 'array', 'min:1', 'max:20'],
            'itens.*.relogio_id' => ['required', 'integer', 'distinct', 'exists:relogios,id'],
            'itens.*.quantidade' => ['required', 'integer', 'min:1', 'max:100'],
        ];
    }
}
