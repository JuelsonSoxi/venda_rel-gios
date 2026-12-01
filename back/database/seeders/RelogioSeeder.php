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
            ['p692', 'Poedagar 692 Cronógrafo', 'Poedagar', 'Cronógrafo', 17000, 'Cronógrafo desportivo, ponteiros luminosos, resistência à água até 30 m, bracelete em couro genuíno.', 'quartzo', 'Couro', 'masculino', '30', 'poedagar-692.jpg'],
            ['azul', 'Poedagar Azul Rosé', 'Poedagar', 'Elegante', 18000, 'Movimento de quartzo, resistência à água 3 ATM, vidro Hardlex e mostrador azul.', 'quartzo', 'Couro', 'masculino', '30', 'poedagar-azul.jpg'],
            ['aco', 'Poedagar Aço Clássico', 'Poedagar', 'Clássico', 18000, 'Bracelete em aço inoxidável, mostrador preto texturado, movimento de quartzo e calendário.', 'quartzo', 'Aço inoxidável', 'masculino', '30', 'poedagar-aco.jpg'],
            ['bin', 'Binbond Ouro e Prata', 'Binbond', 'Elegante', 18000, 'Mostrador com cristais, indicação de dia e data, acabamento dourado e prateado.', 'quartzo', 'Aço inoxidável', 'feminino', '30', 'binbond.jpg'],
            ['dg', 'Dazzling Grafite', 'Dazzling', 'Clássico', 16000, 'Movimento de quartzo, vidro mineral endurecido e caixa em liga metálica.', 'quartzo', 'Couro', 'masculino', '30', 'dazzling-grafite.jpg'],
            ['da', 'Dazzling Areia', 'Dazzling', 'Clássico', 16000, 'Movimento de quartzo, vidro mineral endurecido e caixa em liga metálica.', 'quartzo', 'Couro', 'unissexo', '30', 'dazzling-areia.jpg'],
            ['p888', 'Poedagar 888 Executivo', 'Poedagar', 'Elegante', 22000, 'Mostrador refinado com calendário e acabamento em aço para ocasiões especiais.', 'quartzo', 'Aço inoxidável', 'masculino', '50', 'poedagar-888.jpg'],
            ['p810', 'Poedagar 810 Noite', 'Poedagar', 'Minimalista', 19500, 'Perfil discreto, mostrador escuro de leitura clara e bracelete confortável.', 'quartzo', 'Couro', 'unissexo', '30', 'poedagar-810.jpg'],
            ['p100', 'Poedagar Ocean', 'Poedagar', 'Desportivo', 24500, 'Design desportivo com caixa robusta e resistência à água para o quotidiano.', 'quartzo', 'Aço inoxidável', 'masculino', '100', 'poedagar-ocean.jpg'],
            ['b200', 'Binbond Classic Gold', 'Binbond', 'Clássico', 21000, 'Acabamento dourado, mostrador de leitura simples e pulseira metálica ajustável.', 'quartzo', 'Aço inoxidável', 'masculino', '30', 'binbond-classic-gold.jpg'],
            ['b310', 'Binbond Elegance', 'Binbond', 'Elegante', 20500, 'Caixa delicada e mostrador elegante para uso diário ou eventos.', 'quartzo', 'Aço inoxidável', 'feminino', '30', 'binbond-elegance.jpg'],
            ['b500', 'Binbond Chrono Steel', 'Binbond', 'Cronógrafo', 26000, 'Cronógrafo analógico com caixa em aço e marcadores luminosos.', 'quartzo', 'Aço inoxidável', 'masculino', '50', 'binbond-chrono-steel.jpg'],
            ['d120', 'Dazzling Slim', 'Dazzling', 'Minimalista', 15500, 'Relógio leve de perfil fino, com mostrador minimalista e bracelete macia.', 'quartzo', 'Couro', 'feminino', '30', 'dazzling-slim.jpg'],
            ['d250', 'Dazzling Active', 'Dazzling', 'Desportivo', 17500, 'Modelo desportivo e versátil, com mostrador de alto contraste.', 'quartzo', 'Silicone', 'unissexo', '50', 'dazzling-active.jpg'],
            ['c100', 'Curren Urban Chrono', 'Curren', 'Cronógrafo', 28000, 'Cronógrafo urbano com caixa metálica e mostrador de inspiração contemporânea.', 'quartzo', 'Aço inoxidável', 'masculino', '50', 'curren-urban-chrono.jpg'],
            ['c220', 'Curren Heritage', 'Curren', 'Clássico', 24000, 'Linhas clássicas, calendário e bracelete confortável para o dia a dia.', 'quartzo', 'Couro', 'masculino', '30', 'curren-heritage.jpg'],
            ['l310', 'Lige Automatic', 'Lige', 'Elegante', 42000, 'Movimento automático e mostrador aberto numa peça de inspiração mecânica.', 'automatico', 'Aço inoxidável', 'masculino', '50', 'lige-automatic.jpg'],
            ['l410', 'Lige Sport Pro', 'Lige', 'Desportivo', 34000, 'Caixa robusta, ponteiros luminosos e resistência reforçada à água.', 'quartzo', 'Silicone', 'masculino', '100', 'lige-sport-pro.jpg'],
            ['s500', 'Skmei Digital Active', 'Skmei', 'Desportivo', 19000, 'Relógio digital leve com funções úteis para atividade e uso diário.', 'smart', 'Silicone', 'unissexo', '50', 'skmei-digital-active.jpg'],
            ['s700', 'Skmei Connected', 'Skmei', 'Smartwatch', 52000, 'Smartwatch com ecrã digital e funcionalidades conectadas para o quotidiano.', 'smart', 'Silicone', 'unissexo', '30', 'skmei-connected.jpg'],
            ['p210', 'Poedagar Rose Bracelet', 'Poedagar', 'Elegante', 21500, 'Relógio feminino delicado com mostrador claro e bracelete rosé para ocasiões especiais.', 'quartzo', 'Aço inoxidável', 'feminino', '30', 'poedagar-rose-bracelet.jpg'],
            ['p220', 'Poedagar Flora', 'Poedagar', 'Elegante', 23500, 'Mostrador floral e acabamento dourado numa peça feminina de inspiração clássica.', 'quartzo', 'Aço inoxidável', 'feminino', '30', 'poedagar-flora.jpg'],
            ['b410', 'Binbond Gold Petite', 'Binbond', 'Clássico', 19800, 'Caixa compacta dourada e mostrador claro, pensados para um visual feminino intemporal.', 'quartzo', 'Aço inoxidável', 'feminino', '30', 'binbond-gold-petite.jpg'],
            ['d330', 'Dazzling Rose Petite', 'Dazzling', 'Elegante', 18500, 'Perfil delicado em tom rosé com mostrador minimalista e leitura simples.', 'quartzo', 'Aço inoxidável', 'feminino', '30', 'dazzling-rose-petite.jpg'],
            ['l220', 'Lige Silver Classic', 'Lige', 'Minimalista', 20500, 'Relógio feminino prateado de linhas simples, leve para o uso diário.', 'quartzo', 'Aço inoxidável', 'feminino', '30', 'lige-silver-classic.jpg'],
            ['c330', 'Curren Pearl Blush', 'Curren', 'Elegante', 22800, 'Bracelete decorativa em tons rosé e mostrador claro para completar um conjunto elegante.', 'quartzo', 'Aço inoxidável', 'feminino', '30', 'curren-pearl-blush.jpg'],
        ];
        $coresMostrador = [
            'p210' => 'Branco',
            'p220' => 'Branco',
            'b410' => 'Champanhe',
            'd330' => 'Branco',
            'l220' => 'Prateado',
            'c330' => 'Rosé',
        ];

        foreach ($relogios as [$referencia, $modelo, $nomeMarca, $nomeCategoria, $preco, $descricao, $movimento, $bracelete, $genero, $resistenciaAgua, $imagem]) {
            $relogio = Relogio::firstOrNew(['referencia' => $referencia]);
            $novo = ! $relogio->exists;
            $imagemDemonstracao = $imagem ? $this->copiarImagemDemonstracao($imagem) : null;
            $relogio->fill([
                'marca_id' => Marca::where('nome', $nomeMarca)->value('id'),
                'categoria_id' => Categoria::where('nome', $nomeCategoria)->value('id'),
                'modelo' => $modelo,
                'descricao' => $descricao,
                'preco' => $preco,
                'tipo_movimento' => $movimento,
                'material_caixa' => 'Aço inoxidável',
                'material_bracelete' => $bracelete,
                'diametro_mm' => 40,
                'resistencia_agua_m' => (int) $resistenciaAgua,
                'genero' => $genero,
                'cor_mostrador' => $coresMostrador[$referencia] ?? (str_contains($referencia, 'azul') ? 'Azul' : 'Preto'),
                'garantia_meses' => 12,
                'imagem' => $imagemDemonstracao ?? $relogio->imagem,
                'estado' => 'disponivel',
            ]);
            if ($novo) {
                $relogio->quantidade_stock = 10;
            }
            $relogio->save();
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
