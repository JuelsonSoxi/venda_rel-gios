<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Catalogo\AtualizarCategoriaRequest;
use App\Http\Requests\Catalogo\GuardarCategoriaRequest;
use App\Http\Resources\CategoriaResource;
use App\Models\Categoria;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoriaController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return CategoriaResource::collection(Categoria::query()->orderBy('nome')->paginate(100));
    }

    public function store(GuardarCategoriaRequest $request): JsonResponse
    {
        return (new CategoriaResource(Categoria::create($request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Categoria $categoria): CategoriaResource
    {
        return new CategoriaResource($categoria);
    }

    public function update(AtualizarCategoriaRequest $request, Categoria $categoria): CategoriaResource
    {
        $categoria->update($request->validated());

        return new CategoriaResource($categoria->refresh());
    }

    public function destroy(Categoria $categoria): JsonResponse
    {
        if ($categoria->relogios()->exists()) {
            return response()->json(['mensagem' => 'A categoria tem relógios associados e não pode ser removida.'], 409);
        }

        $categoria->delete();

        return response()->json(status: 204);
    }
}
