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
        $compra = DB::transaction(function () use ($request): Compra {
            $relogio = Relogio::query()->lockForUpdate()->findOrFail($request->integer('relogio_id'));

            if ($relogio->estado !== 'disponivel' || $relogio->quantidade_stock < 1) {
                abort(409, 'O relógio não está disponível para compra.');
            }

            $relogio->decrement('quantidade_stock');

            return Compra::create([
                'utilizador_id' => $request->user()->id,
                'relogio_id' => $relogio->id,
                'valor_total' => $relogio->preco,
                'estado' => 'pendente',
                'data_compra' => now(),
            ]);
        });

        return (new CompraResource($compra->load(['utilizador', 'relogio.marca', 'relogio.categoria'])))
            ->response()
            ->setStatusCode(201);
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
            Relogio::query()->whereKey($compra->relogio_id)->lockForUpdate()->increment('quantidade_stock');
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
            Relogio::query()->whereKey($compra->relogio_id)->lockForUpdate()->increment('quantidade_stock');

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
