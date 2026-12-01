<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Compras\CriarCompraRequest;
use App\Http\Requests\Compras\LevantarCompraRequest;
use App\Http\Requests\Compras\ListarComprasRequest;
use App\Http\Requests\Compras\RejeitarCompraRequest;
use App\Http\Resources\CompraResource;
use App\Models\Compra;
use App\Models\Relogio;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class CompraController extends Controller
{
    public function index(ListarComprasRequest $request): AnonymousResourceCollection
    {
        $consulta = Compra::query()->with(['utilizador', 'relogio.marca', 'relogio.categoria']);

        if ($request->user()->perfil !== 'administrador') {
            $consulta->where('utilizador_id', $request->user()->id);
        }

        $consulta->when($request->input('estado'), fn (Builder $query, string $estado) => $query->where('estado', $estado))
            ->when($request->input('data_de'), fn (Builder $query, string $data) => $query->whereDate('data_compra', '>=', $data))
            ->when($request->input('data_ate'), fn (Builder $query, string $data) => $query->whereDate('data_compra', '<=', $data))
            ->orderByDesc('data_compra');

        return CompraResource::collection($consulta->paginate($request->integer('por_pagina', 15)));
    }

    public function store(CriarCompraRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $itens = $validated['itens'] ?? [[
            'relogio_id' => $validated['relogio_id'],
            'quantidade' => $validated['quantidade'] ?? 1,
        ]];

        $compras = DB::transaction(function () use ($request, $itens) {
            $ids = collect($itens)->pluck('relogio_id')->map(fn ($id) => (int) $id)->sort()->values();
            $relogios = Relogio::query()
                ->whereIn('id', $ids)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');
            $criados = collect();

            foreach ($itens as $item) {
                $relogio = $relogios->get((int) $item['relogio_id']);
                $quantidade = (int) ($item['quantidade'] ?? 1);

                if (! $relogio || $relogio->estado !== 'disponivel' || $relogio->quantidade_stock < $quantidade) {
                    abort(409, 'Uma ou mais peças não têm stock suficiente para a reserva.');
                }

                $relogio->decrement('quantidade_stock', $quantidade);
                $criados->push(Compra::create([
                    'utilizador_id' => $request->user()->id,
                    'relogio_id' => $relogio->id,
                    'quantidade' => $quantidade,
                    'valor_total' => $relogio->preco * $quantidade,
                    'estado' => 'pendente',
                    'data_compra' => now(),
                ]));
            }

            return $criados;
        });

        $compras->each(fn (Compra $compra) => $compra->load(['utilizador', 'relogio.marca', 'relogio.categoria']));

        if (isset($validated['itens'])) {
            return CompraResource::collection($compras)->response()->setStatusCode(201);
        }

        return (new CompraResource($compras->first()))->response()->setStatusCode(201);
    }

    public function show(Request $request, Compra $compra): CompraResource|JsonResponse
    {
        if ($request->user()->perfil !== 'administrador' && $compra->utilizador_id !== $request->user()->id) {
            return response()->json(['mensagem' => 'Compra não encontrada.'], 404);
        }

        return new CompraResource($compra->load(['utilizador', 'relogio.marca', 'relogio.categoria', 'fatura']));
    }

    public function cancelar(Request $request, Compra $compra): JsonResponse
    {
        if ($compra->utilizador_id !== $request->user()->id) {
            return response()->json(['mensagem' => 'Compra não encontrada.'], 404);
        }

        DB::transaction(function () use ($compra): void {
            $compra = Compra::query()->lockForUpdate()->findOrFail($compra->id);

            if ($compra->estado !== 'pendente') {
                abort(409, 'Só é possível cancelar compras pendentes.');
            }

            $compra->update(['estado' => 'cancelada']);
            Relogio::query()->whereKey($compra->relogio_id)->lockForUpdate()->increment('quantidade_stock', $compra->quantidade);
        });

        return response()->json(['mensagem' => 'Compra cancelada.']);
    }

    public function validar(Compra $compra): CompraResource|JsonResponse
    {
        return DB::transaction(function () use ($compra): CompraResource|JsonResponse {
            $compra = Compra::query()->lockForUpdate()->findOrFail($compra->id);

            if ($compra->estado !== 'pendente') {
                return response()->json(['mensagem' => 'Só é possível validar compras pendentes.'], 409);
            }

            $compra->update(['estado' => 'validada']);

            return new CompraResource($compra->refresh()->load(['utilizador', 'relogio.marca', 'relogio.categoria']));
        });
    }

    public function rejeitar(RejeitarCompraRequest $request, Compra $compra): CompraResource|JsonResponse
    {
        return DB::transaction(function () use ($request, $compra): CompraResource|JsonResponse {
            $compra = Compra::query()->lockForUpdate()->findOrFail($compra->id);

            if ($compra->estado !== 'pendente') {
                return response()->json(['mensagem' => 'Só é possível rejeitar compras pendentes.'], 409);
            }

            $compra->update([
                'estado' => 'rejeitada',
                'motivo_rejeicao' => $request->validated('motivo_rejeicao'),
            ]);
            Relogio::query()->whereKey($compra->relogio_id)->lockForUpdate()->increment('quantidade_stock', $compra->quantidade);

            return new CompraResource($compra->refresh()->load(['utilizador', 'relogio.marca', 'relogio.categoria']));
        });
    }

    public function levantar(LevantarCompraRequest $request, Compra $compra): CompraResource|JsonResponse
    {
        return DB::transaction(function () use ($request, $compra): CompraResource|JsonResponse {
            $compra = Compra::query()->lockForUpdate()->findOrFail($compra->id);

            if ($compra->estado !== 'validada') {
                return response()->json(['mensagem' => 'Só é possível registar o levantamento de compras validadas.'], 409);
            }

            $compra->update([
                'estado' => 'levantada',
                'numero_serie' => $request->validated('numero_serie'),
                'inicio_garantia' => $request->validated('inicio_garantia'),
            ]);

            return new CompraResource($compra->refresh()->load(['utilizador', 'relogio.marca', 'relogio.categoria']));
        });
    }
}
