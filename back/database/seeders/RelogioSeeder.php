<?php

namespace Database\Seeders;

use App\Models\Categoria;
use App\Models\Marca;
use App\Models\Relogio;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class RelogioSeeder extends Seeder
{
    public function run(): void
    {
        $relogios = [
            ['p692', 'Poedagar 692 Cronógrafo', 'Poedagar', 'Cronógrafo', 17000, 'Cronógrafo desportivo, ponteiros luminosos, resistência à água até 30 m, bracelete em couro genuíno.', 'Couro', '30', 'poedagar-692.jpg'],
            ['azul', 'Poedagar Azul Rosé', 'Poedagar', 'Elegante', 18000, 'Movimento de quartzo, resistência à água 3 ATM, vidro Hardlex e mostrador azul.', 'Couro', '30', 'poedagar-azul.jpg'],
            ['aco', 'Poedagar Aço Clássico', 'Poedagar', 'Clássico', 18000, 'Bracelete em aço inoxidável, mostrador preto texturado, movimento de quartzo e calendário.', 'Aço inoxidável', '30', 'poedagar-aco.jpg'],
            ['bin', 'Binbond Ouro e Prata', 'Binbond', 'Elegante', 18000, 'Mostrador com cristais, indicação de dia e data, acabamento dourado e prateado.', 'Aço inoxidável', '30', 'binbond.jpg'],
            ['dg', 'Dazzling Grafite', 'Dazzling', 'Clássico', 16000, 'Movimento de quartzo, vidro mineral endurecido e caixa em liga metálica.', 'Couro', '30', 'dazzling-grafite.jpg'],
            ['da', 'Dazzling Areia', 'Dazzling', 'Clássico', 16000, 'Movimento de quartzo, vidro mineral endurecido e caixa em liga metálica.', 'Couro', '30', 'dazzling-areia.jpg'],
        ];

        foreach ($relogios as [$referencia, $modelo, $nomeMarca, $nomeCategoria, $preco, $descricao, $bracelete, $resistenciaAgua, $imagem]) {
            Relogio::updateOrCreate(
                ['referencia' => $referencia],
                [
                    'marca_id' => Marca::where('nome', $nomeMarca)->value('id'),
                    'categoria_id' => Categoria::where('nome', $nomeCategoria)->value('id'),
                    'modelo' => $modelo,
                    'descricao' => $descricao,
                    'preco' => $preco,
                    'tipo_movimento' => 'quartzo',
                    'material_caixa' => 'Liga metálica',
                    'material_bracelete' => $bracelete,
                    'diametro_mm' => 40,
                    'resistencia_agua_m' => (int) $resistenciaAgua,
                    'genero' => 'masculino',
                    'cor_mostrador' => str_contains($referencia, 'azul') ? 'Azul' : 'Preto',
                    'garantia_meses' => 12,
                    'quantidade_stock' => 10,
                    'imagem' => $this->copiarImagemDemonstracao($imagem),
                    'estado' => 'disponivel',
                ]
            );
        }
    }

    private function copiarImagemDemonstracao(string $nome): ?string
    {
        $destino = 'relogios/'.$nome;

        if (Storage::disk('public')->exists($destino)) {
            return $nome;
        }

        $origem = base_path('../front/public/img/'.$nome);

        if (! is_file($origem)) {
            return null;
        }

        $conteudo = file_get_contents($origem);

        if ($conteudo === false || ! Storage::disk('public')->put($destino, $conteudo)) {
            throw new RuntimeException("Não foi possível copiar a imagem demonstrativa: {$nome}");
        }

        return $nome;
    }
}
