<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerificarPerfil
{
    public function handle(Request $request, Closure $next, string ...$perfis): Response
    {
        if (! $request->user() || ! in_array($request->user()->perfil, $perfis, true)) {
            return response()->json(['mensagem' => 'Não tem autorização para executar esta ação.'], 403);
        }

        return $next($request);
    }
}
