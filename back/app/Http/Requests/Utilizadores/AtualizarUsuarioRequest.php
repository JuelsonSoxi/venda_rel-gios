<?php

namespace App\Http\Requests\Utilizadores;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class AtualizarUsuarioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $usuario = $this->route('usuario');
        $usuarioId = is_object($usuario) ? $usuario->getKey() : $usuario;

        return [
            'nome' => ['sometimes', 'required', 'string', 'max:100'],
            'email' => [
                'sometimes',
                'required',
                'string',
                'email',
                'max:150',
                'regex:/^[A-Za-z0-9._%+-]+@multitel\.co\.ao$/i',
                Rule::unique('users', 'email')->ignore($usuarioId),
            ],
            'telefone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'password' => ['sometimes', 'nullable', 'string', Password::min(8)->mixedCase()->numbers()->symbols()],
            'perfil' => ['sometimes', Rule::in(['cliente', 'administrador'])],
        ];
    }
}
