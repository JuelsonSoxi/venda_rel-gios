<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Autenticacao\AtualizarPerfilRequest;
use App\Http\Requests\Autenticacao\EntrarRequest;
use App\Http\Requests\Autenticacao\RegistarUsuarioRequest;
use App\Http\Resources\UsuarioResource;
use App\Models\Utilizador;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

class AutenticacaoController extends Controller
{
    public function registar(RegistarUsuarioRequest $request): JsonResponse
    {
        $usuario = Utilizador::create($request->validated() + ['perfil' => 'cliente']);
        $token = $usuario->createToken('tempus-api')->plainTextToken;

        return response()->json([
            'mensagem' => 'Conta criada com sucesso.',
            'token' => $token,
            'tipo_token' => 'Bearer',
            'utilizador' => new UsuarioResource($usuario),
        ], 201);
    }

    public function entrar(EntrarRequest $request): JsonResponse
    {
        $dados = $request->validated();
        $usuario = Utilizador::where('email', $dados['email'])->first();

        if (! $usuario || ! Hash::check($dados['password'], $usuario->password)) {
            return response()->json(['mensagem' => 'Credenciais inválidas.'], 401);
        }

        return response()->json([
            'token' => $usuario->createToken('tempus-api')->plainTextToken,
            'tipo_token' => 'Bearer',
            'utilizador' => new UsuarioResource($usuario),
        ]);
    }

    public function sair(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->json(['mensagem' => 'Sessão terminada.']);
    }

    public function utilizadorAtual(Request $request): UsuarioResource
    {
        return new UsuarioResource($request->user());
    }

    public function atualizarPerfil(AtualizarPerfilRequest $request): UsuarioResource
    {
        $dados = $request->validated();

        if (empty($dados['password'])) {
            unset($dados['password']);
        }

        $request->user()->update($dados);

        return new UsuarioResource($request->user()->refresh());
    }
}
