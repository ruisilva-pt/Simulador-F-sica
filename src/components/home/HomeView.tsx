import React from 'react';
import { SIMULATORS_CONFIG, SimulatorConfig } from '../../config/simulators';
import { Challenge } from '../../types/challenges';
import { getChallengeAttempts, getStudentNick } from '../../utils/storage';
import {
  Rocket,
  Activity,
  Target,
  Award,
  BookOpen,
  ArrowRight,
  GraduationCap,
  SearchCheck,
} from 'lucide-react';
import { SocraticTutorAvatar } from '../tutor/SocraticTutorAvatar';

interface HomeViewProps {
  challenges: Challenge[];
  onNavigate: (route: string) => void;
  onOpenSimulator: (simId: string) => void;
}

const getStationIcon = (sim: SimulatorConfig, size: 'sm' | 'md' = 'md') => {
  const cls = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  switch (sim.iconName) {
    case 'Rocket':
      return <Rocket className={cls} />;
    case 'Activity':
      return <Activity className={cls} />;
    case 'MessageCircleQuestion':
      return <SocraticTutorAvatar size={size === 'sm' ? 'xs' : 'sm'} />;
    case 'SearchCheck':
      return <SearchCheck className={cls} />;
    default:
      return <Rocket className={cls} />;
  }
};

const getStationThemeClasses = (simId: string) => {
  switch (simId) {
    case 'movimento-retilineo':
      return {
        button: 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/30',
        cardHover: 'hover:border-amber-500/50',
        iconBox:
          'bg-amber-500/10 text-amber-400 border-amber-500/20 group-hover:bg-amber-500/20',
        badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        titleHover: 'group-hover:text-amber-400',
      };
    case 'tutor-socratico':
      return {
        button: 'bg-sky-700 hover:bg-sky-600 text-white shadow-sky-900/30',
        cardHover: 'hover:border-sky-500/50',
        iconBox: 'bg-sky-500/10 text-sky-400 border-sky-500/20 group-hover:bg-sky-500/20',
        badge: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
        titleHover: 'group-hover:text-sky-300',
      };
    case 'caca-ao-erro':
      return {
        button: 'bg-emerald-700 hover:bg-emerald-600 text-white shadow-emerald-900/30',
        cardHover: 'hover:border-emerald-500/50',
        iconBox:
          'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 group-hover:bg-emerald-500/20',
        badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
        titleHover: 'group-hover:text-emerald-300',
      };
    case 'lancamento-projeteis':
    default:
      return {
        button: 'bg-teal-600 hover:bg-teal-500 text-white shadow-teal-900/30',
        cardHover: 'hover:border-teal-500/50',
        iconBox:
          'bg-teal-500/10 text-teal-400 border-teal-500/20 group-hover:bg-teal-500/20',
        badge: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
        titleHover: 'group-hover:text-teal-400',
      };
  }
};

export const HomeView: React.FC<HomeViewProps> = ({
  challenges,
  onNavigate,
  onOpenSimulator,
}) => {
  const nick = getStudentNick();
  const attempts = getChallengeAttempts();
  const activeChallenges = challenges.filter((c) => c.active);
  const completedCount = activeChallenges.filter((c) => attempts[c.id]?.succeeded).length;
  const availableStations = SIMULATORS_CONFIG.filter((s) => s.status === 'disponivel');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Banner Principal de Boas-Vindas com Hiperligações para Todas as Estações Construídas */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/40 border border-teal-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs font-mono">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Física 12.º Ano • Aprendizagens Essenciais</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight leading-tight">
            Laboratório de Física Virtual
            <span className="block text-teal-400 text-xl sm:text-2xl font-bold mt-1">
              Escola Secundária Viriato
            </span>
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            Explora a cinemática de forma rigorosa, visual e quantitativa. Simula o movimento retilíneo (MRU e MRUA) e lançamentos de projéteis, esclarece dúvidas com o tutor socrático Galileu e treina a deteção de erros na Caça ao Erro.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {availableStations.map((sim, idx) => {
              const styles = getStationThemeClasses(sim.id);
              return (
                <button
                  key={sim.id}
                  type="button"
                  onClick={() => onOpenSimulator(sim.id)}
                  className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-lg ${styles.button}`}
                >
                  {getStationIcon(sim, 'sm')}
                  <span>
                    Estação {idx + 1}: {sim.name}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onNavigate('desafios')}
              className="flex items-center space-x-2 px-3.5 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs sm:text-sm font-semibold transition border border-slate-700"
            >
              <Target className="w-4 h-4 text-amber-400" />
              <span>Ver {activeChallenges.length} Desafios</span>
            </button>
          </div>
        </div>

        {/* Efeito de Fundo Decorativo Suave */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-teal-500/10 to-transparent pointer-events-none hidden md:block" />
      </div>

      {/* Cartões Diretos para Todas as Estações Construídas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
            Estações Disponíveis ({availableStations.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('simuladores')}
            className="text-xs text-teal-400 hover:text-teal-300 font-semibold flex items-center space-x-1 transition"
          >
            <span>Ver catálogo completo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {availableStations.map((sim, idx) => {
            const styles = getStationThemeClasses(sim.id);
            return (
              <button
                key={sim.id}
                type="button"
                onClick={() => onOpenSimulator(sim.id)}
                className={`text-left bg-slate-900 border border-slate-800 ${styles.cardHover} rounded-xl p-5 shadow-lg cursor-pointer transition group flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center border transition ${styles.iconBox}`}
                    >
                      {getStationIcon(sim, 'md')}
                    </div>
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${styles.badge}`}
                    >
                      Estação {idx + 1}
                    </span>
                  </div>
                  <h3 className={`font-bold text-slate-100 text-sm mb-1 transition ${styles.titleHover}`}>
                    {sim.name}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {sim.shortDescription}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-slate-300 group-hover:text-white transition">
                  <span>Abrir estação</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Atalhos de Progresso e Catálogo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('progresso')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-teal-500/50 rounded-xl p-5 shadow-lg cursor-pointer transition group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 group-hover:bg-emerald-500/20 transition">
              <Award className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-teal-400 font-bold">
              {completedCount} / {activeChallenges.length} desafios
            </span>
          </div>
          <h3 className="font-bold text-slate-100 text-sm mb-1 group-hover:text-teal-400 transition">
            O Meu Progresso
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Identificado como <span className="text-slate-200 font-semibold">{nick || 'Aluno'}</span>. Guarda tentativas e exporta código para o professor.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('simuladores')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-sky-500/50 rounded-xl p-5 shadow-lg cursor-pointer transition group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/20 group-hover:bg-sky-500/20 transition">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/30">
              {availableStations.length} de {SIMULATORS_CONFIG.length} Ativas
            </span>
          </div>
          <h3 className="font-bold text-slate-100 text-sm mb-1 group-hover:text-sky-400 transition">
            Catálogo de Simuladores
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Acede às {availableStations.length} estações ativas e às próximas estações de Movimento Circular e Colisões.
          </p>
        </button>
      </div>

      {/* Síntese Conceitual das Aprendizagens Essenciais */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
        <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-teal-400" />
          <span>Fórmulas Fundamentais em Uso nas Estações</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-slate-500 text-[10px]">MRU / Eixo Ox (Projéteis)</div>
            <div className="text-sky-300 font-bold mt-1">x(t) = x₀ + v₀ₓ · t</div>
            <div className="text-slate-500 text-[10px] mt-0.5">Velocidade constante (a = 0)</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-slate-500 text-[10px]">MRUA (1D e Eixo Oy)</div>
            <div className="text-teal-300 font-bold mt-1">x(t) = x₀ + v₀t + ½at²</div>
            <div className="text-slate-500 text-[10px] mt-0.5">v(t) = v₀ + a · t</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-slate-500 text-[10px]">Alcance Máximo (y₀ = 0)</div>
            <div className="text-amber-300 font-bold mt-1">X_máx para θ = 45°</div>
            <div className="text-slate-500 text-[10px] mt-0.5">Ângulos complementares</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-slate-500 text-[10px]">Deslocamento Gráfico v(t)</div>
            <div className="text-emerald-300 font-bold mt-1">Δx = Área sob curva v(t)</div>
            <div className="text-slate-500 text-[10px] mt-0.5">v² = v₀² + 2aΔx</div>
          </div>
        </div>
      </div>
    </div>
  );
};
