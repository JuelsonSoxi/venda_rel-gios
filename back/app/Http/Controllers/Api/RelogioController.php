<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Catalogo\AtualizarRelogioRequest;
use App\Http\Requests\Catalogo\GuardarRelogioRequest;
use App\Http\Requests\Catalogo\ListarRelogiosRequest;
use App\Http\Resources\RelogioResource;
use App\Models\Relogio;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class RelogioController extends Controller
{
    public function index(ListarRelogiosRequest $request): AnonymousResourceCollection
    {
        return RelogioResource::collection(
            $this->consultaCatalogo($request)->where('estado', 'disponivel')->where('quantidade_stock', '>', 0)
                ->paginate($request->integer('por_pagina', 15))
        );
    }

    public function gestao(ListarRelogiosRequest $request): AnonymousResourceCollection
    {
        return RelogioResource::collection(
            $this->consultaCatalogo($request)->paginate($request->integer('por_pagina', 15))
        );
    }

    public function store(GuardarRelogioRequest $request): JsonResponse
    {
        $dados = $request->validated();
        $dados['imagem'] = $this->guardarImagem($request->file('imagem'));

        return (new RelogioResource(Relogio::create($dados)->load(['marca', 'categoria'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Relogio $relogio): RelogioResource|JsonResponse
    {
        if ($relogio->estado !== 'disponivel' || $relogio->quantidade_stock < 1) {
            return response()->json(['mensagem' => 'Relógio não encontrado.'], 404);
        }

        return new RelogioResource($relogio->load(['marca', 'categoria']));
    }

    public function showGestao(Relogio $relogio): RelogioResource
    {
        return new RelogioResource($relogio->load(['marca', 'categoria']));
    }

    public function update(AtualizarRelogioRequest $request, Relogio $relogio): RelogioResource
    {
        $dados = $request->validated();
        $imagemAntiga = $relogio->imagem;

        if ($request->hasFile('imagem')) {
            $dados['imagem'] = $this->guardarImagem($request->file('imagem'));
        } else {
            unset($dados['imagem']);
        }

        $relogio->update($dados);

        if (isset($dados['imagem']) && $imagemAntiga) {
            Storage::disk('public')->delete('relogios/'.$imagemAntiga);
        }

        return new RelogioResource($relogio->refresh()->load(['marca', 'categoria']));
    }

    public function destroy(Relogio $relogio): JsonResponse
    {
        if ($relogio->compras()->exists()) {
            $relogio->update(['estado' => 'indisponivel']);

            return response()->json([
                'mensagem' => 'O relógio tem compras associadas e foi marcado como indisponível.',
                'relogio' => new RelogioResource($relogio->refresh()),
            ]);
        }

        $imagem = $relogio->imagem;
        $relogio->delete();

        if ($imagem) {
            Storage::disk('public')->delete('relogios/'.$imagem);
        }

        return response()->json(status: 204);
    }

    private function consultaCatalogo(ListarRelogiosRequest $request): Builder
    {
        $filtros = $request->validated();

        return Relogio::query()
            ->with(['marca', 'categoria'])
            ->when($filtros['pesquisa'] ?? null, function (Builder $query, string $pesquisa): void {
                $query->where(function (Builder $subquery) use ($pesquisa): void {
                    $subquery->where('modelo', 'like', '%'.$pesquisa.'%')
                        ->orWhere('referencia', 'like', '%'.$pesquisa.'%')
                        ->orWhereHas('marca', fn (Builder $marca) => $marca->where('nome', 'like', '%'.$pesquisa.'%'));
                });
            })
            ->when($filtros['marca_id'] ?? null, fn (Builder $query, int $marcaId) => $query->where('marca_id', $marcaId))
            ->when($filtros['categoria_id'] ?? null, fn (Builder $query, int $categoriaId) => $query->where('categoria_id', $categoriaId))
            ->when($filtros['tipo_movimento'] ?? null, fn (Builder $query, string $tipo) => $query->where('tipo_movimento', $tipo))
            ->when($filtros['genero'] ?? null, fn (Builder $query, string $genero) => $query->where('genero', $genero))
            ->when($filtros['preco_min'] ?? null, fn (Builder $query, float $preco) => $query->where('preco', '>=', $preco))
            ->when($filtros['preco_max'] ?? null, fn (Builder $query, float $preco) => $query->where('preco', '<=', $preco))
            ->orderBy('modelo');
    }

    private function guardarImagem(UploadedFile $imagem): string
    {
        $nome = Str::uuid().'.'.$imagem->extension();

        if ($imagem->storeAs('relogios', $nome, 'public') === false) {
            throw new RuntimeException('Não foi possível guardar a imagem do relógio.');
        }

        return $nome;
    }
}
