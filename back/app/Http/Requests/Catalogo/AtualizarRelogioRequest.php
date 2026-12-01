<?php

namespace App\Http\Requests\Catalogo;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AtualizarRelogioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $relogio = $this->route('relogio');
        $relogioId = is_object($relogio) ? $relogio->getKey() : $relogio;

        return [
            'referencia' => ['sometimes', 'required', 'string', 'max:50', Rule::unique('relogios', 'referencia')->ignore($relogioId)],
            'marca_id' => ['sometimes', 'required', 'integer', 'exists:marcas,id'],
            'categoria_id' => ['sometimes', 'required', 'integer', 'exists:categorias,id'],
            'modelo' => ['sometimes', 'required', 'string', 'max:100'],
            'descricao' => ['sometimes', 'nullable', 'string'],
            'preco' => ['sometimes', 'required', 'numeric', 'gt:0'],
            'tipo_movimento' => ['sometimes', 'required', Rule::in(['automatico', 'quartzo', 'manual', 'smart'])],
            'material_caixa' => ['sometimes', 'nullable', 'string', 'max:60'],
            'material_bracelete' => ['sometimes', 'nullable', 'string', 'max:60'],
            'diametro_mm' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'resistencia_agua_m' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'genero' => ['sometimes', 'required', Rule::in(['masculino', 'feminino', 'unissexo'])],
            'cor_mostrador' => ['sometimes', 'nullable', 'string', 'max:40'],
            'garantia_meses' => ['sometimes', 'required', 'integer', 'min:0'],
            'quantidade_stock' => ['sometimes', 'required', 'integer', 'min:0'],
            'imagem' => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'estado' => ['sometimes', Rule::in(['disponivel', 'indisponivel'])],
        ];
    }
}
