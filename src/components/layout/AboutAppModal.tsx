import React, { useEffect } from 'react';
import { Info, ShieldCheck, Database, Bot, X } from 'lucide-react';

interface AboutAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutAppModal: React.FC<AboutAppModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-app-title"
    >
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/30">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 id="about-app-title" className="text-base font-bold text-slate-100">
                Sobre esta app
              </h3>
              <p className="text-xs text-slate-400">
                Laboratório de Física Virtual • Escola Secundária Viriato
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela Sobre esta app"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          Esta aplicação educativa apoia o estudo de Física do 12.º ano com simuladores interativos,
          o tutor socrático Galileu e a estação Caça ao Erro. Consulta abaixo que dados são tratados e
          onde permanecem guardados:
        </p>

        <div className="space-y-3">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs leading-relaxed">
              <div className="font-bold text-slate-100">1. Código anónimo</div>
              <p className="text-slate-300">
                Usas apenas um número de turma ou alcunha escolar escolhida por ti, sem nome próprio
                nem e-mail. Esse código serve exclusivamente para identificar os teus resumos e o
                progresso que decidires exportar.
              </p>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3">
            <Database className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs leading-relaxed">
              <div className="font-bold text-slate-100">2. Progresso no navegador</div>
              <p className="text-slate-300">
                As tentativas nos simuladores, os registos de lançamentos, os resumos da Caça ao Erro,
                as contagens anónimas de temas do Galileu e os problemas reportados ao professor ficam
                guardados apenas no armazenamento local deste navegador. A sessão do Modo Professor fica
                só em memória enquanto a página está aberta.
              </p>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3">
            <Bot className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs leading-relaxed">
              <div className="font-bold text-slate-100">
                3. O que vai para o modelo de inteligência artificial
              </div>
              <p className="text-slate-300">
                Quando conversas com o Galileu ou usas a voz gerada por inteligência artificial, são
                enviados através do servidor da escola apenas o texto da tua dúvida de Física, o nível
                de ajuda e os valores técnicos da estação (como velocidades, ângulos e acelerações).
                Antes do envio, o navegador filtra automaticamente e-mails, telefones, NIF, IBAN,
                códigos postais, moradas e nomes próprios. O teu código de aluno nunca é enviado ao
                modelo.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs sm:text-sm font-bold transition shadow"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
