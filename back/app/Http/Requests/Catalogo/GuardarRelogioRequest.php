<?php

namespace App\Http\Requests\Catalogo;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GuardarRelogioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'referencia' => ['required', 'string', 'max:50', 'unique:relogios,referencia'],
            'marca_id' => ['required', 'integer', 'exists:marcas,id'],
            'categoria_id' => ['required', 'integer', 'exists:categorias,id'],
            'modelo' => ['required', 'string', 'max:100'],
            'descricao' => ['nullable', 'string'],
            'preco' => ['required', 'numeric', 'gt:0'],
            'tipo_movimento' => ['required', Rule::in(['automatico', 'quartzo', 'manual', 'smart'])],
            'material_caixa' => ['nullable', 'string', 'max:60'],
            'material_bracelete' => ['nullable', 'string', 'max:60'],
            'diametro_mm' => ['nullable', 'integer', 'min:1'],
            'resistencia_agua_m' => ['nullable', 'integer', 'min:0'],
            'genero' => ['required', Rule::in(['masculino', 'feminino', 'unissexo'])],
            'cor_mostrador' => ['nullable', 'string', 'max:40'],
            'garantia_meses' => ['required', 'integer', 'min:0'],
            'quantidade_stock' => ['required', 'integer', 'min:0'],
            'imagem' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'estado' => ['sometimes', Rule::in(['disponivel', 'indisponivel'])],
        ];
    }
}
