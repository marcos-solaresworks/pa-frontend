# Gráfica Ltda - Plataforma PCL Frontend

Aplicação frontend em Next.js para a plataforma de processamento de arquivos PCL da Gráfica Ltda.

## Funcionalidades

- **Autenticação**: Login seguro com JWT
- **Dashboard**: Visão geral com estatísticas e métricas
- **Gerenciamento de Clientes**: Listagem e cadastro de clientes
- **Gerenciamento de Lotes**: Upload, listagem e acompanhamento de processamento
- **Perfis de Processamento**: Configuração de perfis PCL
- **Perfil do Usuário**: Informações da conta

## Tecnologias Utilizadas

- **Next.js 15** - Framework React
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização
- **shadcn/ui** - Componentes UI
- **React Hook Form** - Formulários
- **Zod** - Validação
- **Lucide React** - Ícones

## Como Executar

1. Instale as dependências:
```bash
npm install
```

2. Execute o servidor de desenvolvimento:
```bash
npm run dev
```

3. Abra [http://localhost:3000](http://localhost:3000) no navegador

## Estrutura do Projeto

```
src/
├── app/                    # Páginas Next.js
│   ├── dashboard/         # Dashboard principal
│   ├── clientes/          # Gerenciamento de clientes
│   ├── lotes/             # Gerenciamento de lotes
│   │   └── [id]/          # Detalhes do lote
│   ├── perfis/            # Perfis de processamento
│   ├── perfil/            # Perfil do usuário
│   ├── login/             # Página de login
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Página inicial
├── components/            # Componentes reutilizáveis
│   ├── ui/               # Componentes shadcn/ui
│   ├── Layout.tsx        # Layout com sidebar
│   └── ProtectedRoute.tsx # Proteção de rotas
└── contexts/             # Contextos React
    └── AuthContext.tsx   # Contexto de autenticação
```

## API

A aplicação se conecta à API Central da Gráfica Ltda. Certifique-se de que a API esteja rodando e configure as URLs corretas no código.

## Desenvolvimento

- Use `npm run build` para build de produção
- Use `npm run lint` para verificação de código
- Componentes seguem as melhores práticas de acessibilidade e responsividade
