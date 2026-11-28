import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import api from '../services/api';
import { Loja } from '../types';
import { useAuth } from '../contexts/AuthContext';

export function ConfiguracoesPage() {
  const { loja, atualizarLojaLocal } = useAuth();

  const [nomeFantasia, setNomeFantasia] = useState(loja?.nome_fantasia ?? '');
  const [whatsapp, setWhatsapp] = useState(loja?.whatsapp ?? '');
  const [chavePix, setChavePix] = useState(loja?.chave_pix ?? '');
  const [percentualSinal, setPercentualSinal] = useState(
    String(loja?.percentual_sinal_padrao ?? 50),
  );
  const [capacidadeDiaria, setCapacidadeDiaria] = useState(
    String(loja?.capacidade_diaria_padrao ?? 5),
  );
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        const { data } = await api.get<Loja>('/loja');
        setNomeFantasia(data.nome_fantasia);
        setWhatsapp(data.whatsapp);
        setChavePix(data.chave_pix);
        setPercentualSinal(String(data.percentual_sinal_padrao));
        setCapacidadeDiaria(String(data.capacidade_diaria_padrao));
        atualizarLojaLocal(data);
      } catch {
        // Mantém estado local caso falhe
      }
    }
    carregar();
  }, []);

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setSalvo(false);
    setSalvando(true);
    try {
      const { data } = await api.put<Loja>('/loja', {
        nome_fantasia: nomeFantasia,
        whatsapp,
        chave_pix: chavePix,
        percentual_sinal_padrao: Number(percentualSinal),
        capacidade_diaria_padrao: Number(capacidadeDiaria),
      });
      atualizarLojaLocal(data);
      setSalvo(true);
    } catch (err: any) {
      setErro(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Erro ao atualizar configurações.',
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
          Configurações da Operação
        </h1>
        <p className="text-sm text-slate-500">
          Parâmetros globais de recebimento Pix, sinal padrão e trava diária de capacidade.
        </p>
      </div>

      {erro && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {erro}
        </div>
      )}
      {salvo && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          Configurações salvas e aplicadas em toda a plataforma.
        </div>
      )}

      <form
        onSubmit={handleSalvar}
        className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Nome Fantasia da Loja / Ateliê
          </label>
          <input
            type="text"
            required
            value={nomeFantasia}
            onChange={(e) => setNomeFantasia(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              WhatsApp Comercial
            </label>
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="11999999999"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Chave Pix (exibida no link público)
            </label>
            <input
              type="text"
              value={chavePix}
              onChange={(e) => setChavePix(e.target.value)}
              placeholder="CPF, CNPJ, e-mail ou chave aleatória"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Percentual de Sinal Padrão (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              required
              value={percentualSinal}
              onChange={(e) => setPercentualSinal(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
            />
            <span className="text-[11px] text-slate-400">
              Usado para calcular automaticamente o valor de entrada das encomendas.
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Capacidade Diária Máxima (pedidos/dia)
            </label>
            <input
              type="number"
              min="1"
              max="500"
              required
              value={capacidadeDiaria}
              onChange={(e) => setCapacidadeDiaria(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
            />
            <span className="text-[11px] text-slate-400">
              Ao atingir o limite na data de entrega, o Keryx exige confirmação de encaixe.
            </span>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={salvando}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {salvando ? 'Salvando...' : 'Salvar Configurações'}
          </button>
        </div>
      </form>
    </div>
  );
}
