<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            MarcaSeeder::class,
            CategoriaSeeder::class,
            RelogioSeeder::class,
        ]);

        if (app()->environment(['local', 'testing'])) {
            $this->call([
                UsuarioSeeder::class,
                DemoComprasSeeder::class,
            ]);
        }
    }
}
