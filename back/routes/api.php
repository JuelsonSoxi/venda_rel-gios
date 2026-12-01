<?php

use App\Http\Controllers\Api\AutenticacaoController;
use App\Http\Controllers\Api\CategoriaController;
use App\Http\Controllers\Api\CompraController;
use App\Http\Controllers\Api\FaturaController;
use App\Http\Controllers\Api\MarcaController;
use App\Http\Controllers\Api\RelogioController;
use App\Http\Controllers\Api\UsuarioController;
use Illuminate\Support\Facades\Route;

Route::prefix('autenticacao')->name('autenticacao.')->group(function () {
    Route::post('/registar', [AutenticacaoController::class, 'registar'])->name('registar');
    Route::post('/entrar', [AutenticacaoController::class, 'entrar'])->name('entrar');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/sair', [AutenticacaoController::class, 'sair'])->name('sair');
        Route::get('/utilizador', [AutenticacaoController::class, 'utilizadorAtual'])->name('utilizador');
        Route::patch('/perfil', [AutenticacaoController::class, 'atualizarPerfil'])->name('perfil.atualizar');
    });
});

Route::get('/marcas', [MarcaController::class, 'index'])->name('marcas.index');
Route::get('/marcas/{marca}', [MarcaController::class, 'show'])->name('marcas.show');
Route::get('/categorias', [CategoriaController::class, 'index'])->name('categorias.index');
Route::get('/categorias/{categoria}', [CategoriaController::class, 'show'])->name('categorias.show');
Route::get('/relogios', [RelogioController::class, 'index'])->name('relogios.index');
Route::get('/relogios/{relogio}', [RelogioController::class, 'show'])->name('relogios.show');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/compras', [CompraController::class, 'index'])->name('compras.index');
    Route::post('/compras', [CompraController::class, 'store'])->middleware('perfil:cliente')->name('compras.store');
    Route::get('/compras/{compra}', [CompraController::class, 'show'])->name('compras.show');
    Route::post('/compras/{compra}/cancelar', [CompraController::class, 'cancelar'])->name('compras.cancelar');
    Route::get('/faturas', [FaturaController::class, 'index'])->name('faturas.index');
    Route::get('/faturas/{fatura}', [FaturaController::class, 'show'])->name('faturas.show');

    Route::middleware('perfil:administrador')->group(function () {
        Route::get('/usuarios', [UsuarioController::class, 'index'])->name('usuarios.index');
        Route::post('/usuarios', [UsuarioController::class, 'store'])->name('usuarios.store');
        Route::get('/usuarios/{usuario}', [UsuarioController::class, 'show'])->name('usuarios.show');
        Route::put('/usuarios/{usuario}', [UsuarioController::class, 'update'])->name('usuarios.update');
        Route::patch('/usuarios/{usuario}', [UsuarioController::class, 'update'])->name('usuarios.patch');
        Route::delete('/usuarios/{usuario}', [UsuarioController::class, 'destroy'])->name('usuarios.destroy');

        Route::post('/marcas', [MarcaController::class, 'store'])->name('marcas.store');
        Route::put('/marcas/{marca}', [MarcaController::class, 'update'])->name('marcas.update');
        Route::patch('/marcas/{marca}', [MarcaController::class, 'update'])->name('marcas.patch');
        Route::delete('/marcas/{marca}', [MarcaController::class, 'destroy'])->name('marcas.destroy');

        Route::post('/categorias', [CategoriaController::class, 'store'])->name('categorias.store');
        Route::put('/categorias/{categoria}', [CategoriaController::class, 'update'])->name('categorias.update');
        Route::patch('/categorias/{categoria}', [CategoriaController::class, 'update'])->name('categorias.patch');
        Route::delete('/categorias/{categoria}', [CategoriaController::class, 'destroy'])->name('categorias.destroy');

        Route::get('/gestao/relogios', [RelogioController::class, 'gestao'])->name('gestao.relogios.index');
        Route::get('/gestao/relogios/{relogio}', [RelogioController::class, 'showGestao'])->name('gestao.relogios.show');
        Route::post('/relogios', [RelogioController::class, 'store'])->name('relogios.store');
        Route::put('/relogios/{relogio}', [RelogioController::class, 'update'])->name('relogios.update');
        Route::patch('/relogios/{relogio}', [RelogioController::class, 'update'])->name('relogios.patch');
        Route::delete('/relogios/{relogio}', [RelogioController::class, 'destroy'])->name('relogios.destroy');

        Route::post('/compras/{compra}/validar', [CompraController::class, 'validar'])->name('compras.validar');
        Route::post('/compras/{compra}/rejeitar', [CompraController::class, 'rejeitar'])->name('compras.rejeitar');
        Route::post('/compras/{compra}/levantar', [CompraController::class, 'levantar'])->name('compras.levantar');
        Route::post('/compras/{compra}/fatura', [FaturaController::class, 'emitir'])->name('compras.fatura.emitir');
    });
});
