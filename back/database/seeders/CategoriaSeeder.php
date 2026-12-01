<?php

namespace Database\Seeders;

use App\Models\Categoria;
use Illuminate\Database\Seeder;

class CategoriaSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Cronógrafo', 'Clássico', 'Elegante', 'Desportivo', 'Minimalista', 'Smartwatch'] as $name) {
            Categoria::firstOrCreate(['nome' => $name]);
        }
    }
}
