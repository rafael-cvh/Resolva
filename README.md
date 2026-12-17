# Resolva é um Sistema de Gerenciamento de Chamados

É um sistema web desenvolvido como atividade avaliativa para disciplina de Front-End do IFMA.
O objetivo do projeto é permitir o gerenciamento de chamados de suporte técnico, com diferentes formas de acesso para administradores, técnicos e os clientes.

# tecnologias utilizadas
Next.js 
typeScript
Tailwind CSS
shadcn/ui
Better Auth
Prisma ORM
PostgreSQL

# Funcionalidades

Cadastro, login e logout de usuários.
Dashboard mostrando indicadores de chamados.
Cadastro, listagem, edição e exclusão de chamados.
Visualização detalhada dos chamados.
poder alterar de status: aberto, em andamento e concluído.
Definição de prioridade: baixa, média e alta.
Atribuição dos técnicos aos chamados.
Gerenciamento de usuários e seus perfis.
Buscar por título, status e prioridade.

# Perfis do sistema
Administrador:
Visualiza e gerencia todos os chamados.
Atribui técnicos aos chamados.
Gerencia os perfis dos usuários.

Técnico:
Visualiza os chamados atribuídos a ele.
Pode atualizar o status dos chamados sob sua responsabilidade.

Solicitante/cliente
Visualiza seus próprios chamados.
Pode criar chamados.
Pode editar e excluir seus chamados caso estejam  abertos.

# Como executar o projeto

# 1. requisitos necessarios

Bun instalado.
Docker Desktop instalado e em execução (caso seja windows)
Git instalado.

# 2. clonar o repositório

```bash
git clone https://github.com/rafael-cvh/Resolva.git
cd resolva
```

# 3. instalar as dependências

```bash
bun install
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto e copie o texto de .env.example, depois gere sua chave do Better:

```env
DATABASE_URL="postgresql://resolva:resolva123@localhost:5434/resolva?schema=public"
BETTER_AUTH_URL="http://localhost:3001"
BETTER_AUTH_SECRET=
```

# 5. Iniciar o banco de dados

```bash
docker compose up -d
```

# 6. Aplicar as migrações e gerar o Prisma Client

```bash
bunx prisma migrate deploy --config prisma7.config.ts
bunx prisma generate --config prisma7.config.ts
```

# 7. Iniciar a aplicação

```bash
bun dev
```
Acessar: http://localhost:3001

