/**
 * Laboratório de Física, Escola Secundária Viriato
 * Plataforma didática para o Ensino Secundário (12.º Ano)
 * Desenvolvido segundo as Aprendizagens Essenciais de Física (Portugal)
 */

import React, { useEffect, useState } from 'react';
import { Navigation } from './components/layout/Navigation';
import { AboutAppModal } from './components/layout/AboutAppModal';
import { HomeView } from './components/home/HomeView';
import { ProjectileSimulatorView } from './components/simulator/ProjectileSimulatorView';
import { RectilinearSimulatorView } from './components/rectilinear/RectilinearSimulatorView';
import { SocraticTutorView } from './components/tutor/SocraticTutorView';
import { ErrorHuntView } from './components/errorHunt/ErrorHuntView';
import { SimulatorsCatalogView } from './components/simulator/SimulatorsCatalogView';
import { ChallengesListView } from './components/challenges/ChallengesListView';
import { StudentProgressView } from './components/student/StudentProgressView';
import { TeacherPortal } from './components/teacher/TeacherPortal';
import { PinModal } from './components/teacher/PinModal';
import { StudentNickModal } from './components/student/StudentNickModal';
import { getAllChallenges, getStudentNick } from './utils/storage';
import { Challenge } from './types/challenges';
import { TutorLaunchContext } from './config/tutorSocratic';

const A11Y_STORAGE_KEY = 'esv_a11y_prefs';
const MIN_FONT_STEP = -1; // 14px (87.5%)
const MAX_FONT_STEP = 3; // 22px (137.5%)

interface A11yPrefs {
  fontStep: number;
  highContrast: boolean;
}

function loadA11yPrefs(): A11yPrefs {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return { fontStep: 0, highContrast: false };
    const parsed = JSON.parse(raw) as Partial<A11yPrefs>;
    const rawStep = typeof parsed.fontStep === 'number' ? Math.round(parsed.fontStep) : 0;
    return {
      fontStep: Math.min(MAX_FONT_STEP, Math.max(MIN_FONT_STEP, rawStep)),
      highContrast: Boolean(parsed.highContrast),
    };
  } catch {
    return { fontStep: 0, highContrast: false };
  }
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<string>('inicio');
  const [studentNick, setStudentNickState] = useState<string>(getStudentNick());
  const [challenges, setChallenges] = useState<Challenge[]>(getAllChallenges());
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [tutorLaunchContext, setTutorLaunchContext] = useState<TutorLaunchContext | null>(null);

  // Acessibilidade (A+/A- e Alto Contraste)
  const [a11yPrefs, setA11yPrefs] = useState<A11yPrefs>(loadA11yPrefs);

  // Estados dos Modais e Sessão do Professor (estritamente em memória)
  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [isNickModalOpen, setIsNickModalOpen] = useState<boolean>(!getStudentNick());
  const [isAboutModalOpen, setIsAboutModalOpen] = useState<boolean>(false);
  const [teacherSession, setTeacherSession] = useState<{
    token: string;
    usesEnvPin: boolean;
  } | null>(null);

  const isTeacherModeActive = teacherSession !== null;

  useEffect(() => {
    const px = 16 + a11yPrefs.fontStep * 2;
    document.documentElement.style.fontSize = `${px}px`;
    document.documentElement.classList.toggle('high-contrast', a11yPrefs.highContrast);
    try {
      localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(a11yPrefs));
    } catch {
      // Ignorar falhas de armazenamento local
    }
  }, [a11yPrefs]);

  const handleDecreaseFont = () => {
    setA11yPrefs((prev) => ({
      ...prev,
      fontStep: Math.max(MIN_FONT_STEP, prev.fontStep - 1),
    }));
  };

  const handleIncreaseFont = () => {
    setA11yPrefs((prev) => ({
      ...prev,
      fontStep: Math.min(MAX_FONT_STEP, prev.fontStep + 1),
    }));
  };

  const handleToggleHighContrast = () => {
    setA11yPrefs((prev) => ({
      ...prev,
      highContrast: !prev.highContrast,
    }));
  };

  const handleAskTutor = (context: TutorLaunchContext) => {
    setTutorLaunchContext(context);
    setCurrentRoute('simulador/tutor-socratico');
  };

  const handleRefreshChallenges = () => {
    setChallenges(getAllChallenges());
  };

  const handleOpenChallenge = (challenge: Challenge) => {
    setActiveChallenge(challenge);
    setCurrentRoute(`simulador/${challenge.simulatorId}`);
  };

  const handleTeacherSuccess = (token: string, usesEnvPin: boolean) => {
    setTeacherSession({ token, usesEnvPin });
    setIsPinModalOpen(false);
    setCurrentRoute('professor');
  };

  const handleExitTeacherMode = () => {
    if (teacherSession?.token) {
      void fetch('/api/professor/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${teacherSession.token}` },
      }).catch(() => {});
    }
    setTeacherSession(null);
    setCurrentRoute('inicio');
  };

  const handleSaveNick = (newNick: string) => {
    setStudentNickState(newNick);
    setIsNickModalOpen(false);
  };

  const fontPercent = Math.round(((16 + a11yPrefs.fontStep * 2) / 16) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-white">
      {/* Barra de Navegação Superior com Acessibilidade e Logotipo da ES Viriato */}
      <Navigation
        currentRoute={currentRoute}
        onNavigate={(route) => {
          if (route === 'professor' && !isTeacherModeActive) {
            setIsPinModalOpen(true);
          } else {
            setCurrentRoute(route);
          }
        }}
        studentNick={studentNick}
        onOpenNickModal={() => setIsNickModalOpen(true)}
        onOpenTeacherPinModal={() => setIsPinModalOpen(true)}
        isTeacherModeActive={isTeacherModeActive}
        onDecreaseFont={handleDecreaseFont}
        onIncreaseFont={handleIncreaseFont}
        canDecreaseFont={a11yPrefs.fontStep > MIN_FONT_STEP}
        canIncreaseFont={a11yPrefs.fontStep < MAX_FONT_STEP}
        fontPercent={fontPercent}
        highContrast={a11yPrefs.highContrast}
        onToggleHighContrast={handleToggleHighContrast}
        onOpenAbout={() => setIsAboutModalOpen(true)}
      />

      {/* Conteúdo Principal da Rota Ativa */}
      <main className="flex-1 px-3 sm:px-6 lg:px-8 py-6 sm:py-8 print:p-0 print:m-0">
        {currentRoute === 'inicio' && (
          <HomeView
            challenges={challenges}
            onNavigate={(route) => setCurrentRoute(route)}
            onOpenSimulator={(simId) => setCurrentRoute(`simulador/${simId}`)}
          />
        )}

        {currentRoute === 'simulador/lancamento-projeteis' && (
          <ProjectileSimulatorView
            challenges={challenges}
            activeChallenge={activeChallenge}
            setActiveChallenge={setActiveChallenge}
            onRefreshAttempts={handleRefreshChallenges}
            onAskTutor={handleAskTutor}
          />
        )}

        {currentRoute === 'simulador/movimento-retilineo' && (
          <RectilinearSimulatorView
            challenges={challenges}
            activeChallenge={activeChallenge}
            setActiveChallenge={setActiveChallenge}
            onRefreshAttempts={handleRefreshChallenges}
            isTeacherModeActive={isTeacherModeActive}
            onAskTutor={handleAskTutor}
          />
        )}

        {currentRoute === 'simulador/tutor-socratico' && (
          <SocraticTutorView
            launchContext={tutorLaunchContext}
            onClearLaunchContext={() => setTutorLaunchContext(null)}
          />
        )}

        {currentRoute === 'simulador/caca-ao-erro' && (
          <ErrorHuntView onAskTutor={handleAskTutor} />
        )}

        {currentRoute === 'simuladores' && (
          <SimulatorsCatalogView
            onSelectSimulator={(simId) => {
              setCurrentRoute(`simulador/${simId}`);
            }}
          />
        )}

        {currentRoute === 'desafios' && (
          <ChallengesListView
            challenges={challenges}
            onSelectChallenge={handleOpenChallenge}
          />
        )}

        {currentRoute === 'progresso' && (
          <StudentProgressView
            allChallenges={challenges}
            onOpenChallenge={handleOpenChallenge}
          />
        )}

        {currentRoute === 'professor' && teacherSession && (
          <TeacherPortal
            challenges={challenges}
            onRefreshChallenges={handleRefreshChallenges}
            onExitTeacherMode={handleExitTeacherMode}
            teacherToken={teacherSession.token}
            usesEnvPin={teacherSession.usesEnvPin}
          />
        )}
      </main>

      {/* Rodapé Institucional */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-4 sm:px-6 text-center text-xs text-slate-500 font-mono print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span>Escola Secundária Viriato • Viseu</span>
            <span>|</span>
            <span className="text-slate-400">Departamento de Física e Química</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>12.º Ano de Escolaridade • Modelo Físico Ideal (Sem Resistência do Ar)</span>
            <button
              type="button"
              onClick={() => setIsAboutModalOpen(true)}
              className="text-teal-400 hover:text-teal-300 underline font-semibold"
            >
              Sobre esta app
            </button>
          </div>
        </div>
      </footer>

      {/* Modal de PIN do Professor */}
      <PinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={handleTeacherSuccess}
      />

      {/* Modal de Alcunha / Número do Aluno */}
      <StudentNickModal
        isOpen={isNickModalOpen}
        currentNick={studentNick}
        onSave={handleSaveNick}
        onClose={() => setIsNickModalOpen(false)}
        canClose={!!studentNick}
      />

      {/* Modal Sobre esta app */}
      <AboutAppModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
    </div>
  );
}
