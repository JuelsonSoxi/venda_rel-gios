<?php

namespace App\Http\Requests\Utilizadores;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class GuardarUsuarioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nome' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:150', 'regex:/^[A-Za-z0-9._%+-]+@multitel\.co\.ao$/i', 'unique:users,email'],
            'telefone' => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'string', Password::min(8)->mixedCase()->numbers()->symbols()],
            'perfil' => ['sometimes', Rule::in(['cliente', 'administrador'])],
        ];
    }
}
