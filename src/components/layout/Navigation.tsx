import React, { useState } from 'react';
import { SIMULATORS_CONFIG } from '../../config/simulators';
import {
  Rocket,
  Activity,
  RotateCw,
  Shuffle,
  Target,
  Award,
  Lock,
  Menu,
  X,
  User,
  Home,
  SlidersHorizontal,
  ChevronRight,
  SearchCheck,
  Contrast,
  Info,
} from 'lucide-react';
import { SocraticTutorAvatar } from '../tutor/SocraticTutorAvatar';

interface NavigationProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  studentNick: string;
  onOpenNickModal: () => void;
  onOpenTeacherPinModal: () => void;
  isTeacherModeActive: boolean;
  onDecreaseFont: () => void;
  onIncreaseFont: () => void;
  canDecreaseFont: boolean;
  canIncreaseFont: boolean;
  fontPercent: number;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  onOpenAbout: () => void;
}

const getSimulatorNavIcon = (iconName: string) => {
  switch (iconName) {
    case 'Rocket':
      return <Rocket className="w-4 h-4" />;
    case 'Activity':
      return <Activity className="w-4 h-4" />;
    case 'RotateCw':
      return <RotateCw className="w-4 h-4" />;
    case 'Shuffle':
      return <Shuffle className="w-4 h-4" />;
    case 'MessageCircleQuestion':
      return <SocraticTutorAvatar size="xs" />;
    case 'SearchCheck':
      return <SearchCheck className="w-4 h-4" />;
    default:
      return <Rocket className="w-4 h-4" />;
  }
};

export const Navigation: React.FC<NavigationProps> = ({
  currentRoute,
  onNavigate,
  studentNick,
  onOpenNickModal,
  onOpenTeacherPinModal,
  isTeacherModeActive,
  onDecreaseFont,
  onIncreaseFont,
  canDecreaseFont,
  canIncreaseFont,
  fontPercent,
  highContrast,
  onToggleHighContrast,
  onOpenAbout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: string) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  const availableSimItems = SIMULATORS_CONFIG.filter((s) => s.status === 'disponivel').map(
    (sim) => ({
      id: sim.route,
      label: sim.name,
      icon: getSimulatorNavIcon(sim.iconName),
    })
  );

  const navItems = [
    { id: 'inicio', label: 'Início', icon: <Home className="w-4 h-4" /> },
    ...availableSimItems,
    { id: 'simuladores', label: 'Simuladores', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'desafios', label: 'Os Meus Desafios', icon: <Target className="w-4 h-4" /> },
    { id: 'progresso', label: 'O Meu Progresso', icon: <Award className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur border-b border-slate-800 shadow-xl print:hidden">
      {/* Barra compacta de acessibilidade e transparência */}
      <div className="bg-slate-900/90 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400 mr-1 hidden sm:inline">
              Acessibilidade:
            </span>
            <div
              className="inline-flex items-center rounded-md border border-slate-700 bg-slate-950 overflow-hidden"
              role="group"
              aria-label="Tamanho do texto"
            >
              <button
                type="button"
                onClick={onDecreaseFont}
                disabled={!canDecreaseFont}
                aria-label="Diminuir tamanho do texto"
                title="Diminuir tamanho do texto"
                className="px-2.5 py-1 font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40 transition"
              >
                A-
              </button>
              <span
                className="px-2 py-1 text-[11px] font-mono text-slate-400 border-x border-slate-800"
                aria-live="polite"
              >
                {fontPercent}%
              </span>
              <button
                type="button"
                onClick={onIncreaseFont}
                disabled={!canIncreaseFont}
                aria-label="Aumentar tamanho do texto"
                title="Aumentar tamanho do texto"
                className="px-2.5 py-1 font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40 transition"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleHighContrast}
              aria-pressed={highContrast}
              className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold transition ${
                highContrast
                  ? 'bg-amber-600 text-white border-amber-400'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-700'
              }`}
            >
              <Contrast className="w-3.5 h-3.5" />
              <span>Alto contraste</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-950 hover:bg-slate-800 text-teal-300 border border-slate-700 text-xs font-semibold transition"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Sobre esta app</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-2">
          {/* Lado Esquerdo: Logotipo da Escola Secundária Viriato e Título */}
          <button
            type="button"
            onClick={() => handleNav('inicio')}
            className="flex items-center space-x-2.5 sm:space-x-4 cursor-pointer select-none group text-left min-w-0 rounded-xl p-1"
          >
            {/* Logotipo da Escola Secundária Viriato carregado pelo utilizador */}
            <div className="flex-shrink-0 flex items-center justify-center bg-slate-900/60 p-1.5 rounded-xl border border-slate-800 group-hover:border-teal-500/50 transition">
              <img
                src="/assets/aistudio/Logo_Viriato_Alta_Resolucao_7b6078bd.svg"
                alt="Logotipo Escola Secundária Viriato"
                className="h-9 sm:h-12 w-auto object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>

            <div className="flex flex-col min-w-0">
              <span className="text-sm sm:text-base font-extrabold text-slate-100 tracking-tight leading-tight group-hover:text-teal-400 transition truncate">
                Laboratório de Física
              </span>
              <span className="text-[11px] sm:text-xs text-slate-400 font-medium truncate">
                Escola Secundária Viriato • 12.º Ano
              </span>
            </div>
          </button>

          {/* Navegação Desktop */}
          <nav className="hidden lg:flex items-center space-x-1" aria-label="Navegação principal">
            {navItems.map((item) => {
              const isActive = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                    isActive
                      ? 'bg-teal-600/20 text-teal-300 border border-teal-500/40'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Lado Direito: Identificador de Aluno & Botão Modo Professor */}
          <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
            {/* Identificação do Aluno */}
            <button
              type="button"
              onClick={onOpenNickModal}
              className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition"
              title="Clique para alterar o teu código anónimo"
              aria-label={`Código do aluno: ${studentNick || 'Definir Aluno'}`}
            >
              <User className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span className="font-medium max-w-[72px] sm:max-w-[150px] truncate">
                {studentNick || 'Aluno'}
              </span>
            </button>

            {/* Modo Professor */}
            {isTeacherModeActive ? (
              <button
                type="button"
                onClick={() => handleNav('professor')}
                aria-label="Abrir Painel do Professor"
                className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-lg"
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Painel Professor</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenTeacherPinModal}
                aria-label="Aceder ao Modo Professor"
                className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-600/40 hover:bg-amber-950/40 text-amber-300 text-xs font-semibold transition"
                title="Acesso reservado ao professor mediante PIN"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Modo Professor</span>
              </button>
            )}

            {/* Botão de Menu Hambúrguer Mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-slate-900 text-slate-300 hover:text-white border border-slate-800"
              aria-label={mobileMenuOpen ? 'Fechar menu principal' : 'Abrir menu principal'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu Gaveta Mobile */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menu móvel"
          className="lg:hidden bg-slate-950 border-b border-slate-800 px-4 pt-2 pb-4 space-y-1"
        >
          {navItems.map((item) => {
            const isActive = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition ${
                  isActive
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </button>
            );
          })}

          <div className="pt-2 border-t border-slate-800 flex justify-between gap-2">
            <button
              type="button"
              onClick={onOpenNickModal}
              className="flex-1 py-2 text-xs bg-slate-900 text-slate-300 rounded-lg border border-slate-800 flex items-center justify-center space-x-1.5"
            >
              <User className="w-3.5 h-3.5 text-teal-400" />
              <span className="truncate">{studentNick || 'Identificar Aluno'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (isTeacherModeActive) handleNav('professor');
                else onOpenTeacherPinModal();
              }}
              className="flex-1 py-2 text-xs bg-amber-600/20 text-amber-300 rounded-lg border border-amber-600/40 font-bold flex items-center justify-center space-x-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Modo Professor</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
