<?php

namespace Database\Seeders;

use App\Models\Marca;
use Illuminate\Database\Seeder;

class MarcaSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Poedagar', 'Binbond', 'Dazzling', 'Curren', 'Lige', 'Skmei'] as $name) {
            Marca::firstOrCreate(['nome' => $name]);
        }
    }
}
