# API de Gerenciamento de Tarefas

Esta é uma API em Node.js para gerenciar tarefas, aplicando conceitos de CRUD e manipulação de arquivos.

## Estrutura da Tarefa

Cada tarefa possui as seguintes propriedades:

- `id`: Identificador único (UUID)
- `title`: Título da tarefa
- `description`: Descrição detalhada
- `completed_at`: Data de conclusão (null se não concluída)
- `created_at`: Data de criação
- `updated_at`: Data da última atualização

## Instalação

1. Instale as dependências:
   ```bash
   npm install
   ```

## Executando a API

Para iniciar o servidor:

```bash
npm start
```

Ou para desenvolvimento com watch:

```bash
npm run dev
```

O servidor rodará em `http://localhost:3000`.

## Rotas da API

### POST /tasks

Cria uma nova tarefa.

- **Body**: `{ "title": "string", "description": "string" }`
- **Resposta**: Tarefa criada (201)

### GET /tasks

Lista todas as tarefas, com filtros opcionais.

- **Query Params**: `title`, `description` (busca parcial, case-insensitive)
- **Exemplo**: `GET /tasks?title=Task&description=Descrição`

### PUT /tasks/:id

Atualiza uma tarefa existente.

- **Body**: `{ "title": "string", "description": "string" }`
- **Resposta**: Tarefa atualizada (200) ou erro 404 se não encontrada

### DELETE /tasks/:id

Remove uma tarefa.

- **Resposta**: Tarefa removida (200) ou erro 404 se não encontrada

### PATCH /tasks/:id/complete

Alterna o status de conclusão da tarefa.

- **Resposta**: Tarefa atualizada (200) ou erro 404 se não encontrada

## Importação de CSV

Para importar tarefas de um arquivo CSV, execute:

```bash
node import-csv.js
```

Certifique-se de que o servidor esteja rodando e que o arquivo `tasks.csv` esteja no diretório raiz com o formato:

```
title,description
Task 01,Descrição da Task 01
...
```

## Validações

- Campos `title` e `description` são obrigatórios em POST e PUT.
- IDs inexistentes retornam erro 404 com mensagem.
- Busca é case-insensitive e parcial.
