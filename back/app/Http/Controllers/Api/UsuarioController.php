<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Utilizadores\AtualizarUsuarioRequest;
use App\Http\Requests\Utilizadores\GuardarUsuarioRequest;
use App\Http\Requests\Utilizadores\ListarUsuariosRequest;
use App\Http\Resources\UsuarioResource;
use App\Models\Utilizador;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UsuarioController extends Controller
{
    public function index(ListarUsuariosRequest $request): AnonymousResourceCollection
    {
        $consulta = Utilizador::query()->orderBy('nome');

        if ($request->filled('pesquisa')) {
            $consulta->where(function ($query) use ($request) {
                $query->where('nome', 'like', '%'.$request->string('pesquisa').'%')
                    ->orWhere('email', 'like', '%'.$request->string('pesquisa').'%');
            });
        }

        if ($request->filled('perfil')) {
            $consulta->where('perfil', $request->input('perfil'));
        }

        return UsuarioResource::collection($consulta->paginate($request->integer('por_pagina', 15)));
    }

    public function store(GuardarUsuarioRequest $request): JsonResponse
    {
        $dados = $request->validated();
        $dados['perfil'] ??= 'cliente';

        return (new UsuarioResource(Utilizador::create($dados)))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Utilizador $usuario): UsuarioResource
    {
        return new UsuarioResource($usuario);
    }

    public function update(AtualizarUsuarioRequest $request, Utilizador $usuario): UsuarioResource
    {
        $dados = $request->validated();

        if (empty($dados['password'])) {
            unset($dados['password']);
        }

        $usuario->update($dados);

        return new UsuarioResource($usuario->refresh());
    }

    public function destroy(Utilizador $usuario, Request $request): JsonResponse
    {
        if ($usuario->is($request->user())) {
            return response()->json(['mensagem' => 'Não pode remover a própria conta.'], 409);
        }

        if ($usuario->compras()->exists()) {
            return response()->json(['mensagem' => 'O utilizador tem compras associadas e não pode ser removido.'], 409);
        }

        $usuario->delete();

        return response()->json(status: 204);
    }
}
