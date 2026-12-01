# Tempus — API

API Laravel para gestão de utilizadores, catálogo de relógios, compras e faturas.

## Requisitos

- PHP e Composer compatíveis com Laravel 12
- MySQL

Configura o `.env` com a ligação à base de dados. Exemplo para o ambiente local:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=relogios
DB_USERNAME=root
DB_PASSWORD=
```

## Preparar e iniciar

Na primeira instalação:

```bash
composer install
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

A API fica disponível em `http://127.0.0.1:8000/api`. A collection Postman está em
[`postman/Tempus_API.postman_collection.json`](postman/Tempus_API.postman_collection.json).
Os pedidos estão organizados por pastas dentro da collection.

As imagens enviadas no campo `imagem` são guardadas em `storage/app/public/relogios`
com um nome UUID; a base de dados guarda apenas o nome do ficheiro.

## Autenticação e permissões

O registo e a entrada estão em `/autenticacao/registar` e `/autenticacao/entrar`.
As rotas protegidas usam Sanctum e o cabeçalho `Authorization: Bearer <token>`.
Na resposta, `tipo_token` indica o esquema de autenticação (`Bearer`); `token`
contém a credencial a enviar nos pedidos seguintes.

As operações de gestão requerem um utilizador com perfil `administrador`.
Essa autorização é aplicada pelo middleware `perfil`; os Form Requests validam
os dados recebidos. As contas de demonstração são criadas apenas nos ambientes
`local` e `testing`.

O catálogo de demonstração inclui marcas, categorias e 20 relógios. Nos
ambientes `local` e `testing`, os seeders também criam contas de cliente, pedidos
em vários estados e faturas; podem ser executados novamente sem duplicar esses
registos. O registo e a entrada aceitam qualquer endereço de email válido.

`POST /compras` continua a aceitar um relógio (`relogio_id` e `quantidade`
opcional) ou uma seleção de até 20 peças:

```json
{
  "itens": [
    { "relogio_id": 1, "quantidade": 2 },
    { "relogio_id": 4, "quantidade": 1 }
  ]
}
```

Uma reserva conjunta é validada numa única transação; se faltar stock para
qualquer item, nenhuma reserva é criada. Cada relógio gera um pedido associado,
com a quantidade e o valor total correspondentes.

## Organização

Os Form Requests estão separados por funcionalidade em
`app/Http/Requests/Autenticacao`, `Catalogo`, `Compras` e `Utilizadores`.
Os models e relações da aplicação usam nomes em português; a tabela `users` e a
coluna `password` mantêm os nomes pedidos.

## Comandos úteis

Executa os comandos a partir desta pasta (`back`):

```bash
# Iniciar o servidor de desenvolvimento
php artisan serve

# Listar as rotas da API
php artisan route:list --path=api

# Ver o estado das migrations
php artisan migrate:status

# Executar migrations pendentes e seeders
php artisan migrate --seed

# Recriar todas as tabelas e executar os seeders
php artisan migrate:fresh --seed

# Executar os seeders sem recriar as tabelas
php artisan db:seed

# Criar o link público para as imagens
php artisan storage:link

# Executar os testes automatizados
php artisan test

# Limpar caches de rotas, configuração e aplicação
php artisan optimize:clear
```

**Atenção:** `migrate:fresh` apaga todas as tabelas e os dados da base configurada.
Usa-o apenas quando puderes perder os dados locais. Como as migrations foram alteradas diretamente durante o desenvolvimento, usa
`php artisan migrate:fresh --seed` para recriar a base com o esquema atual.

