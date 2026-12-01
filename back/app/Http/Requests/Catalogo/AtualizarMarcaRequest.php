<?php

namespace App\Http\Requests\Catalogo;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AtualizarMarcaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $marca = $this->route('marca');
        $marcaId = is_object($marca) ? $marca->getKey() : $marca;

        return [
            'nome' => ['sometimes', 'required', 'string', 'max:80', Rule::unique('marcas', 'nome')->ignore($marcaId)],
        ];
    }
}
