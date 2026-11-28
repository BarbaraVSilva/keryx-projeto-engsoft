import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calculator, CalendarClock, Link2 } from 'lucide-react';
import { KeryxLogo } from '../components/KeryxLogo';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [modo, setModo] = useState<'LOGIN' | 'CADASTRO'>('LOGIN');
  const [nomeResponsavel, setNomeResponsavel] = useState('');
  const [nomeFantasia, setNomeFantasia] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      if (modo === 'LOGIN') {
        await login(email, senha);
      } else {
        await register({
          nome_responsavel: nomeResponsavel,
          nome_fantasia: nomeFantasia,
          email,
          senha,
          whatsapp: whatsapp || undefined,
        });
      }
      navigate('/');
    } catch (err: any) {
      setErro(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Não foi possível autenticar. Verifique os dados.',
      );
    } finally {
      setCarregando(false);
    }
  }

  function preencherDemo() {
    setModo('LOGIN');
    setEmail('camila@doces.com');
    setSenha('demo1234');
    setErro('');
  }

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col lg:flex-row">
      {/* Painel esquerdo — proposta de valor industrial limpa */}
      <div className="lg:w-1/2 p-8 lg:p-14 flex flex-col justify-between text-white border-b lg:border-b-0 lg:border-r border-slate-800">
        <div>
          <KeryxLogo variant="light" size="lg" />
          <div className="mt-12 max-w-lg">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/10 text-[#06B6D4] border border-cyan-500/20">
              Precision Order &amp; Pricing Engine
            </span>
            <h1 className="mt-5 text-3xl lg:text-4xl font-bold tracking-tight leading-tight">
              Calcule o custo real, trave sua agenda e acompanhe cada encomenda.
            </h1>
            <p className="mt-4 text-slate-400 text-sm lg:text-base leading-relaxed">
              Sistema projetado para quem produz sob demanda e precisa substituir
              planilhas fragmentadas por precificação técnica e fluxo operacional claro.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <Calculator className="w-5 h-5 text-[#06B6D4] mb-2" />
            <p className="text-sm font-semibold">Ficha Técnica</p>
            <p className="text-xs text-slate-400 mt-1">
              Markup e margem bruta recalculados em cascata ao mudar insumos.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <CalendarClock className="w-5 h-5 text-[#10B981] mb-2" />
            <p className="text-sm font-semibold">Capacidade Diária</p>
            <p className="text-xs text-slate-400 mt-1">
              Trava automática de agenda com alerta de encaixe antes do atraso.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <Link2 className="w-5 h-5 text-[#F59E0B] mb-2" />
            <p className="text-sm font-semibold">Link Público + Pix</p>
            <p className="text-xs text-slate-400 mt-1">
              Transparência de status e pagamento do sinal em 1 clique.
            </p>
          </div>
        </div>
      </div>

      {/* Painel direito — formulário */}
      <div className="lg:w-1/2 bg-[#F8FAFC] flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-8 shadow-sm">
          <div className="flex rounded-lg bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setModo('LOGIN');
                setErro('');
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                modo === 'LOGIN'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setModo('CADASTRO');
                setErro('');
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                modo === 'CADASTRO'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Criar Conta
            </button>
          </div>

          <h2 className="text-xl font-bold text-[#0F172A]">
            {modo === 'LOGIN' ? 'Acesse sua operação' : 'Configure sua loja'}
          </h2>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            {modo === 'LOGIN'
              ? 'Entre com seu e-mail e senha para gerenciar pedidos e custos.'
              : 'Crie sua conta gratuita para iniciar com precificação e encomendas.'}
          </p>

          {erro && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {erro}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {modo === 'CADASTRO' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Seu Nome
                  </label>
                  <input
                    type="text"
                    required
                    value={nomeResponsavel}
                    onChange={(e) => setNomeResponsavel(e.target.value)}
                    placeholder="Ex.: Camila Ferreira"
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nome da Loja / Ateliê
                  </label>
                  <input
                    type="text"
                    required
                    value={nomeFantasia}
                    onChange={(e) => setNomeFantasia(e.target.value)}
                    placeholder="Ex.: Ateliê Keryx Doces"
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    WhatsApp da Loja (opcional)
                  </label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                E-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@suaempresa.com"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Senha
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
              />
            </div>

            <button
              type="submit"
              disabled={carregando}
              className="w-full py-2.5 px-4 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {carregando
                ? 'Processando...'
                : modo === 'LOGIN'
                  ? 'Entrar no Keryx'
                  : 'Criar Conta e Começar'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {modo === 'LOGIN' && (
            <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs text-slate-500">
              <div>
                <span className="font-medium text-slate-700">Conta demo:</span>{' '}
                <span className="font-mono-num">camila@doces.com</span> /{' '}
                <span className="font-mono-num">demo1234</span>
              </div>
              <button
                type="button"
                onClick={preencherDemo}
                className="px-2.5 py-1 rounded border border-[#CBD5E1] text-slate-700 hover:bg-slate-50 font-medium cursor-pointer shrink-0"
              >
                Preencher
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
