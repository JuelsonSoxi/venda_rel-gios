<?php

namespace Database\Seeders;

use App\Models\Utilizador;
use Illuminate\Database\Seeder;
use RuntimeException;

class UsuarioSeeder extends Seeder
{
    private const DEMO_PASSWORD = 'TempusLocal2026!';

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('UsuarioSeeder is only available in local and testing environments.');
        }

        $utilizadores = [
            ['Administrador Principal', 'soxi@multitel.co.ao', 'administrador'],
            ['Administrador Secundário', 'juelson@multitel.co.ao', 'administrador'],
            ['Cliente Demonstração 1', 'cliente1@multitel.co.ao', 'cliente'],
            ['Cliente Demonstração 2', 'cliente2@multitel.co.ao', 'cliente'],
            ['Cliente Demonstração 3', 'cliente3@multitel.co.ao', 'cliente'],
            ['Cliente Demonstração 4', 'cliente4@multitel.co.ao', 'cliente'],
        ];

        foreach ($utilizadores as [$nome, $email, $perfil]) {
            Utilizador::withoutTimestamps(fn () => Utilizador::firstOrCreate(
                ['email' => $email],
                [
                    'nome' => $nome,
                    'password' => self::DEMO_PASSWORD,
                    'perfil' => $perfil,
                ]
            ));
        }
    }
}
