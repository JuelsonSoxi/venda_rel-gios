<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Catalogo\AtualizarMarcaRequest;
use App\Http\Requests\Catalogo\GuardarMarcaRequest;
use App\Http\Resources\MarcaResource;
use App\Models\Marca;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MarcaController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return MarcaResource::collection(Marca::query()->orderBy('nome')->paginate(100));
    }

    public function store(GuardarMarcaRequest $request): JsonResponse
    {
        return (new MarcaResource(Marca::create($request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Marca $marca): MarcaResource
    {
        return new MarcaResource($marca);
    }

    public function update(AtualizarMarcaRequest $request, Marca $marca): MarcaResource
    {
        $marca->update($request->validated());

        return new MarcaResource($marca->refresh());
    }

    public function destroy(Marca $marca): JsonResponse
    {
        if ($marca->relogios()->exists()) {
            return response()->json(['mensagem' => 'A marca tem relógios associados e não pode ser removida.'], 409);
        }

        $marca->delete();

        return response()->json(status: 204);
    }
}
