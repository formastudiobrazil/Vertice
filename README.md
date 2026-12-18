# vértice | Hub Comercial de Agentes de IA

React + Vite + Tailwind. Deploy na Vercel.

## Rodar local
```bash
npm install
npm run dev
```

## Subir pro GitHub
```bash
git remote add origin https://github.com/SEU_USUARIO/vertice-hub.git
git push -u origin main
```

## Deploy na Vercel
1. vercel.com > Add New > Project > importar o repositório `vertice-hub`.
2. Framework detectado: Vite. Build `npm run build`, output `dist`. Deploy.
3. Cada `git push` na `main` gera deploy automático; outras branches geram preview.

Alternativa via CLI: `npx vercel` (preview) e `npx vercel --prod`.

## Páginas
- `/` site institucional (landing), com botão **Entrar**
- `/app` sistema (login + painel)

## Login (obrigatório configurar na Vercel)
Vercel > Settings > Environment Variables:

| Variável | Exemplo |
|---|---|
| `VERTICE_USERS` | `felipe@formastudio.com.br:SenhaForte1:Felipe,joao@cliente.com:OutraSenha:João` |
| `VERTICE_SECRET` | texto aleatório com 32+ caracteres |

Formato de cada usuário: `email:senha:Nome`, separados por vírgula. Depois de salvar, faça Redeploy.
Sessão dura 12 horas. Remover o usuário da lista derruba o acesso dele.
Usuário de teste: `teste@formastudio.com.br` funciona enquanto `VERTICE_USERS` não for configurada. Ao configurar, ele deixa de existir.
Em `npm run dev` o login aceita qualquer e-mail e senha (não há /api local; use `npx vercel dev` para testar o login real).

## Suporte e chamados
- Cliente: botão **Suporte** (rodapé e menu) abre a página de chamados.
- Equipe FormaStudio: menu **Chamados** (painel master) vê todos, responde e muda status.
- Quem é master: `VERTICE_MASTERS=email1@formastudio.com.br,email2@...` (sem `VERTICE_USERS`, o usuário de teste é master).
- Para os chamados ficarem salvos: Vercel > Storage > Upstash Redis > Connect ao projeto (plano grátis). Ele cria `KV_REST_API_URL` e `KV_REST_API_TOKEN` sozinho. Sem isso, os chamados ficam em memória e podem sumir.

## Estrutura
```
index.html             site institucional (/)
app/index.html         entrada do sistema (/app)
api/login.js, me.js    autenticação (token assinado HMAC)
api/health.js          GET /api/health
src/data/defaults.js   dados de exemplo
src/store.jsx          estado global + persistência (localStorage)
src/lib/               utilitários, gráficos
src/components/        UI compartilhada (sidebar, modal, toasts)
src/pages/             Visão geral, Agentes (Studio), Conversas, CRM, Copiloto, T.I. e B.I., Canais
```

## Próximo passo (backend real)
Os dados ficam no navegador. Para multiusuário, troque `src/store.jsx` por chamadas a `/api/*` usando Vercel Postgres ou Supabase. Tokens de canais vão em Environment Variables da Vercel, nunca no front.
