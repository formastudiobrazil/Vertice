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

## Estrutura
```
api/health.js          função serverless (GET /api/health)
src/data/defaults.js   dados de exemplo
src/store.jsx          estado global + persistência (localStorage)
src/lib/               utilitários, gráficos
src/components/        UI compartilhada (sidebar, modal, toasts)
src/pages/             Visão geral, Agentes (Studio), Conversas, CRM, Copiloto, T.I. e B.I., Canais
```

## Próximo passo (backend real)
Os dados ficam no navegador. Para multiusuário, troque `src/store.jsx` por chamadas a `/api/*` usando Vercel Postgres ou Supabase. Tokens de canais vão em Environment Variables da Vercel, nunca no front.
