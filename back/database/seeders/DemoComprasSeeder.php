<?php

namespace Database\Seeders;

use App\Models\Compra;
use App\Models\Fatura;
use App\Models\Relogio;
use App\Models\Utilizador;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DemoComprasSeeder extends Seeder
{
    public function run(): void
    {
        $pedidos = [
            ['cliente1@multitel.co.ao', 'p692', 'pendente', 1, 2],
            ['cliente1@multitel.co.ao', 'bin', 'levantada', 1, 25],
            ['cliente2@multitel.co.ao', 'azul', 'validada', 2, 8],
            ['cliente2@multitel.co.ao', 'da', 'rejeitada', 1, 12],
            ['cliente3@multitel.co.ao', 'c100', 'cancelada', 1, 18],
            ['cliente4@multitel.co.ao', 'l310', 'pendente', 1, 1],
        ];
        $compras = collect();

        foreach ($pedidos as [$email, $referencia, $estado, $quantidade, $dias]) {
            $utilizador = Utilizador::where('email', $email)->firstOrFail();
            $relogio = Relogio::where('referencia', $referencia)->firstOrFail();
            $compra = Compra::firstOrCreate(
                ['utilizador_id' => $utilizador->id, 'relogio_id' => $relogio->id],
                [
                    'quantidade' => $quantidade,
                    'valor_total' => $relogio->preco * $quantidade,
                    'estado' => $estado,
                    'motivo_rejeicao' => $estado === 'rejeitada' ? 'Produto indisponível para levantamento.' : null,
                    'numero_serie' => $estado === 'levantada' ? 'TMP-DEMO-0001' : null,
                    'inicio_garantia' => $estado === 'levantada' ? now()->subDays($dias)->toDateString() : null,
                    'data_compra' => now()->subDays($dias),
                ],
            );

            if ($compra->wasRecentlyCreated && ! in_array($estado, ['rejeitada', 'cancelada'], true)) {
                $relogio->decrement('quantidade_stock', $quantidade);
            }

            if (in_array($estado, ['validada', 'levantada'], true)) {
                $compras->push($compra);
            }
        }

        $ultimoNumero = max(
            (int) DB::table('sequencias_fatura')->where('id', 1)->value('ultimo_numero'),
            (int) Fatura::max('numero'),
        );
        foreach ($compras as $compra) {
            if ($compra->fatura()->exists()) {
                continue;
            }

            $ultimoNumero++;
            Fatura::create([
                'compra_id' => $compra->id,
                'numero' => $ultimoNumero,
                'data_emissao' => now()->subDays(1)->toDateString(),
            ]);
        }

        DB::table('sequencias_fatura')->where('id', 1)->update(['ultimo_numero' => $ultimoNumero]);
    }
}
