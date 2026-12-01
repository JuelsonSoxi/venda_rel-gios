<?php

namespace App\Http\Requests\Autenticacao;

use Illuminate\Foundation\Http\FormRequest;

class EntrarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email', 'max:150', 'regex:/^[A-Za-z0-9._%+-]+@multitel\.co\.ao$/i'],
            'password' => ['required', 'string'],
        ];
    }
}
