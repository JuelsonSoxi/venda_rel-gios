<?php

namespace App\Http\Requests\Catalogo;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AtualizarCategoriaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $categoria = $this->route('categoria');
        $categoriaId = is_object($categoria) ? $categoria->getKey() : $categoria;

        return [
            'nome' => ['sometimes', 'required', 'string', 'max:80', Rule::unique('categorias', 'nome')->ignore($categoriaId)],
        ];
    }
}
