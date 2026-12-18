// Função serverless da Vercel: GET /api/health
export default function handler(req, res) {
  res.status(200).json({ status: 'ok', app: 'vertice-hub', time: new Date().toISOString() })
}
