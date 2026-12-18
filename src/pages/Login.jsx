import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../auth'
import { Logo } from '../components/ui'
import { Footer } from '../components/Footer'
import { BetaAviso } from '../App'

// Ícones que sobem ao fundo, como na tela de login do Formail (aqui o símbolo da VÉRTICE)
const drifts = Array.from({ length: 12 }, (_, i) => ({ left: ((i * 83) % 96) + 2, size: 20 + ((i * 7) % 20), d: -((i * 2.3) % 14), t: 13 + ((i * 3) % 9), o: 0.18 + ((i * 5) % 18) / 100 }))

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [ver, setVer] = useState(false)
  const [erro, setErro] = useState('')
  const [load, setLoad] = useState(false)

  const submit = async (e) => {
    e.preventDefault(); setErro(''); setLoad(true)
    try { await login(email.trim(), senha) } catch (err) { setErro(err.message) } finally { setLoad(false) }
  }

  return (
    <div className="min-h-screen flex flex-col bg-page relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {drifts.map((x, i) => (
          <svg key={i} className="fm-drift" width={x.size} height={x.size * 0.9} viewBox="4100 6620 8560 7770" style={{ left: x.left + '%', '--d': x.d + 's', '--t': x.t + 's', '--o': x.o }}>
            <path fill="#FF6A00" d="M11419.23 6639.91l1215.96 0 -2090.22 5062.98c-211.21,511.6 -802.59,930.16 -1314.18,930.16l-1215.97 0 2090.22 -5062.98c211.22,-511.6 802.59,-930.16 1314.19,-930.16z" />
            <path fill="#AB4700" d="M5337.26 8400.57l-1215.96 0 2090.23 5062.98c180.45,437.09 638.4,806.19 1087.01,904.47l716.27 -1734.97 -1363.35 -3302.32c-211.23,-511.6 -802.6,-930.16 -1314.2,-930.16z" />
          </svg>
        ))}
      </div>
      <div className="flex-1 grid place-items-center p-6 relative">
        <div className="w-full max-w-[420px] anim-in">
          <div className="flex justify-center mb-6"><a href="/" aria-label="Voltar ao site"><Logo className="h-14" /></a></div>
          <BetaAviso className="mb-4" />
          <div className="card p-7">
            <div className="text-xl font-semibold mb-1">Entrar</div>
            <div className="text-[13px] text-muted mb-5">Acesse o hub comercial da tua empresa.</div>
            <form onSubmit={submit} className="space-y-3.5">
              <div><label className="label">E-mail</label><input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="voce@empresa.com.br" /></div>
              <div>
                <label className="label">Senha</label>
                <div className="relative">
                  <input type={ver ? 'text' : 'password'} required autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} className="field pr-11" />
                  <button type="button" onClick={() => setVer(!ver)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-brand" aria-label={ver ? 'Ocultar senha' : 'Mostrar senha'}>{ver ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                </div>
              </div>
              {erro && <div className="leaf-sm px-3 py-2.5 text-xs bg-bad/10 text-bad">{erro}</div>}
              <button disabled={load} className="btn-primary w-full py-3">{load ? 'Entrando...' : 'Entrar'}</button>
            </form>
            <a href="/" className="mt-5 inline-flex items-center gap-1.5 text-xs text-muted hover:text-brand"><ArrowLeft size={14} />Voltar ao site</a>
          </div>
        </div>
      </div>
      <Footer flat />
    </div>
  )
}
