<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Marca;
use App\Models\Relogio;
use App\Models\Utilizador;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StorefrontWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_accepts_customer_email_outside_company_domain(): void
    {
        $this->postJson('/api/autenticacao/registar', [
            'nome' => 'Cliente Externo',
            'email' => 'cliente@example.com',
            'password' => 'senha123',
        ])->assertCreated()
            ->assertJsonPath('utilizador.email', 'cliente@example.com');
    }

    public function test_batch_reservation_records_quantities_and_reduces_stock(): void
    {
        $cliente = $this->cliente();
        $primeiro = $this->relogio('TMP-001', 3, 10000);
        $segundo = $this->relogio('TMP-002', 2, 15000);

        $this->actingAs($cliente)->postJson('/api/compras', [
            'itens' => [
                ['relogio_id' => $primeiro->id, 'quantidade' => 2],
                ['relogio_id' => $segundo->id, 'quantidade' => 1],
            ],
        ])->assertCreated()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.quantidade', 2)
            ->assertJsonPath('data.0.valor_total', '20000.00');

        $this->assertDatabaseHas('relogios', ['id' => $primeiro->id, 'quantidade_stock' => 1]);
        $this->assertDatabaseHas('relogios', ['id' => $segundo->id, 'quantidade_stock' => 1]);
    }

    public function test_batch_reservation_rolls_back_if_any_item_has_insufficient_stock(): void
    {
        $cliente = $this->cliente();
        $disponivel = $this->relogio('TMP-003', 3, 10000);
        $semStock = $this->relogio('TMP-004', 1, 15000);

        $this->actingAs($cliente)->postJson('/api/compras', [
            'itens' => [
                ['relogio_id' => $disponivel->id, 'quantidade' => 2],
                ['relogio_id' => $semStock->id, 'quantidade' => 2],
            ],
        ])->assertStatus(409);

        $this->assertDatabaseCount('compras', 0);
        $this->assertDatabaseHas('relogios', ['id' => $disponivel->id, 'quantidade_stock' => 3]);
        $this->assertDatabaseHas('relogios', ['id' => $semStock->id, 'quantidade_stock' => 1]);
    }

    public function test_catalog_can_filter_watches_by_gender(): void
    {
        $this->relogio('GEN-001', 3, 10000, 'masculino');
        $this->relogio('GEN-002', 3, 12000, 'feminino');
        $this->relogio('GEN-003', 3, 14000, 'unissexo');

        $this->getJson('/api/relogios?genero=feminino')->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.genero', 'feminino');
        $this->getJson('/api/relogios?genero=masculino')->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.genero', 'masculino');
    }

    public function test_demo_seeders_populate_catalog_and_orders_idempotently(): void
    {
        Storage::fake('public');

        $this->seed();
        $this->seed();

        $this->assertDatabaseCount('marcas', 6);
        $this->assertDatabaseCount('categorias', 6);
        $this->assertDatabaseCount('relogios', 26);
        $this->assertSame(26, Relogio::whereNotNull('imagem')->count());
        foreach (Relogio::all() as $relogio) {
            $this->assertTrue(Storage::disk('public')->exists('relogios/'.$relogio->imagem));
        }
        $this->assertDatabaseCount('compras', 6);
        $this->assertDatabaseCount('faturas', 2);
    }

    private function cliente(): Utilizador
    {
        return Utilizador::create([
            'nome' => 'Cliente de Teste',
            'email' => fake()->unique()->safeEmail(),
            'password' => 'TempusLocal2026!',
            'perfil' => 'cliente',
        ]);
    }

    private function relogio(string $referencia, int $stock, int $preco, string $genero = 'unissexo'): Relogio
    {
        $marca = Marca::firstOrCreate(['nome' => 'Marca de Teste']);
        $categoria = Categoria::firstOrCreate(['nome' => 'Categoria de Teste']);

        return Relogio::create([
            'referencia' => $referencia,
            'marca_id' => $marca->id,
            'categoria_id' => $categoria->id,
            'modelo' => 'Modelo de Teste',
            'preco' => $preco,
            'tipo_movimento' => 'quartzo',
            'genero' => $genero,
            'garantia_meses' => 12,
            'quantidade_stock' => $stock,
            'estado' => 'disponivel',
        ]);
    }
}
