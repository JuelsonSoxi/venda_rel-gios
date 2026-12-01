<?php

namespace App\Http\Requests\Autenticacao;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class AtualizarPerfilRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $utilizadorId = $this->user()->getKey();

        return [
            'nome' => ['sometimes', 'required', 'string', 'max:100'],
            'email' => [
                'sometimes',
                'required',
                'string',
                'email',
                'max:150',
                'regex:/^[A-Za-z0-9._%+-]+@multitel\.co\.ao$/i',
                Rule::unique('users', 'email')->ignore($utilizadorId),
            ],
            'telefone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'password' => ['sometimes', 'nullable', 'string', Password::min(8)->mixedCase()->numbers()->symbols()],
        ];
    }
}
