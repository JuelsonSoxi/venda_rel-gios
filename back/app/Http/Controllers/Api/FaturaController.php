<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\FaturaResource;
use App\Models\Compra;
use App\Models\Fatura;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class FaturaController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $consulta = Fatura::query()->with(['compra.utilizador', 'compra.relogio.marca', 'compra.relogio.categoria']);

        if ($request->user()->perfil !== 'administrador') {
            $consulta->whereHas('compra', fn ($query) => $query->where('utilizador_id', $request->user()->id));
        }

        return FaturaResource::collection($consulta->orderByDesc('numero')->paginate(15));
    }

    public function show(Request $request, Fatura $fatura): FaturaResource|JsonResponse
    {
        $fatura->loadMissing(['compra.utilizador', 'compra.relogio.marca', 'compra.relogio.categoria']);

        if ($request->user()->perfil !== 'administrador' && $fatura->compra->utilizador_id !== $request->user()->id) {
            return response()->json(['mensagem' => 'Fatura não encontrada.'], 404);
        }

        return new FaturaResource($fatura);
    }

    public function emitir(Compra $compra): FaturaResource|JsonResponse
    {
        $fatura = DB::transaction(function () use ($compra): Fatura|JsonResponse {
            $compra = Compra::query()->lockForUpdate()->findOrFail($compra->id);

            if (! in_array($compra->estado, ['validada', 'levantada'], true)) {
                return response()->json(['mensagem' => 'A fatura só pode ser emitida para compras validadas ou levantadas.'], 409);
            }

            if ($compra->fatura()->exists()) {
                return response()->json(['mensagem' => 'Esta compra já tem uma fatura.'], 409);
            }

            $sequencia = DB::table('sequencias_fatura')->where('id', 1)->lockForUpdate()->first();
            $numero = $sequencia->ultimo_numero + 1;
            DB::table('sequencias_fatura')->where('id', 1)->update(['ultimo_numero' => $numero]);

            return Fatura::create([
                'compra_id' => $compra->id,
                'numero' => $numero,
                'data_emissao' => now()->toDateString(),
            ]);
        });

        if ($fatura instanceof JsonResponse) {
            return $fatura;
        }

        return (new FaturaResource($fatura->load(['compra.utilizador', 'compra.relogio.marca', 'compra.relogio.categoria'])))
            ->response()
            ->setStatusCode(201);
    }
}
