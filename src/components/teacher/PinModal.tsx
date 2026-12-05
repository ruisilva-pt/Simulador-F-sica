import React, { useEffect, useState } from 'react';
import { Lock, ShieldAlert, KeyRound, Loader2 } from 'lucide-react';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, usesEnvPin: boolean) => void;
}

interface PinStatusResponse {
  isPinConfigured: boolean;
  usesEnvPin: boolean;
  minLength: number;
}

export const PinModal: React.FC<PinModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [pin, setPin] = useState<string>('');
  const [confirmPin, setConfirmPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isLoadingStatus, setIsLoadingStatus] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isPinConfigured, setIsPinConfigured] = useState<boolean | null>(null);
  const [minLength, setMinLength] = useState<number>(6);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    setPin('');
    setConfirmPin('');
    setErrorMsg('');
    setIsLoadingStatus(true);

    fetch('/api/professor/status', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Falha ao verificar estado do PIN.');
        return (await res.json()) as PinStatusResponse;
      })
      .then((data) => {
        if (cancelled) return;
        setIsPinConfigured(Boolean(data.isPinConfigured));
        setMinLength(typeof data.minLength === 'number' ? data.minLength : 6);
      })
      .catch(() => {
        if (cancelled) return;
        setErrorMsg('Não foi possível contactar o servidor para validar o PIN.');
        setIsPinConfigured(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingStatus(false);
      });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isLoadingStatus || isPinConfigured === null) return;

    const cleanPin = pin.trim();

    if (!isPinConfigured) {
      if (cleanPin.length < minLength) {
        setErrorMsg(`O novo PIN deve ter pelo menos ${minLength} caracteres.`);
        return;
      }
      if (cleanPin !== confirmPin.trim()) {
        setErrorMsg('Os dois campos do novo PIN não coincidem.');
        return;
      }

      setIsSubmitting(true);
      setErrorMsg('');
      try {
        const res = await fetch('/api/professor/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: cleanPin }),
        });
        const data = (await res.json()) as {
          token?: string;
          usesEnvPin?: boolean;
          error?: string;
        };
        if (!res.ok || !data.token) {
          if (res.status === 409) {
            setIsPinConfigured(true);
          }
          setErrorMsg(data.error || 'Não foi possível definir o PIN.');
          return;
        }
        setPin('');
        setConfirmPin('');
        onSuccess(data.token, Boolean(data.usesEnvPin));
      } catch {
        setErrorMsg('Erro de ligação ao servidor ao guardar o PIN.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!cleanPin) {
      setErrorMsg('Introduz o PIN do Professor.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/professor/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: cleanPin }),
      });
      const data = (await res.json()) as {
        token?: string;
        usesEnvPin?: boolean;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'PIN incorreto. Tenta novamente.');
        return;
      }
      setPin('');
      onSuccess(data.token, Boolean(data.usesEnvPin));
    } catch {
      setErrorMsg('Erro de ligação ao servidor ao validar o PIN.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
            {isPinConfigured === false ? (
              <KeyRound className="w-5 h-5" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
          </div>
          <div>
            <h3 id="pin-modal-title" className="text-base font-bold text-slate-100">
              {isPinConfigured === false
                ? 'Configurar PIN do Modo Professor'
                : 'Acesso ao Modo Professor'}
            </h3>
            <p className="text-xs text-slate-400">Escola Secundária Viriato</p>
          </div>
        </div>

        <div className="p-3 bg-sky-950/40 border border-sky-500/30 rounded-xl text-sky-200 text-xs flex items-start space-x-2.5">
          <ShieldAlert className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold text-white">Segurança da Sessão:</span> O PIN é
            validado no servidor através de resumo criptográfico seguro e a sessão fica guardada
            apenas em memória enquanto esta página está aberta.
          </div>
        </div>

        {isLoadingStatus ? (
          <div className="py-8 flex items-center justify-center space-x-2 text-xs text-slate-300">
            <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
            <span>A verificar configuração no servidor...</span>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {isPinConfigured === false && (
              <p className="text-xs text-amber-200 bg-amber-950/40 border border-amber-500/30 rounded-lg p-3 leading-relaxed">
                Primeira abertura do Modo Professor: define um PIN novo com pelo menos{' '}
                <strong>{minLength} caracteres</strong>.
              </p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="teacher-pin-input" className="text-xs font-semibold text-slate-300">
                {isPinConfigured === false
                  ? `Novo PIN do Professor (mínimo ${minLength} caracteres):`
                  : 'Introduz o PIN do Professor:'}
              </label>
              <input
                id="teacher-pin-input"
                type="password"
                autoFocus
                maxLength={64}
                autoComplete={isPinConfigured === false ? 'new-password' : 'current-password'}
                placeholder={`Mínimo ${minLength} caracteres`}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setErrorMsg('');
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-center text-lg font-mono tracking-widest text-slate-100 focus:border-amber-500"
              />
            </div>

            {isPinConfigured === false && (
              <div className="space-y-1.5">
                <label
                  htmlFor="teacher-pin-confirm-input"
                  className="text-xs font-semibold text-slate-300"
                >
                  Confirmar novo PIN:
                </label>
                <input
                  id="teacher-pin-confirm-input"
                  type="password"
                  maxLength={64}
                  autoComplete="new-password"
                  placeholder="Repete o novo PIN"
                  value={confirmPin}
                  onChange={(e) => {
                    setConfirmPin(e.target.value);
                    setErrorMsg('');
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-center text-lg font-mono tracking-widest text-slate-100 focus:border-amber-500"
                />
              </div>
            )}

            {errorMsg && (
              <div role="alert" className="text-xs text-rose-400 text-center font-mono">
                {errorMsg}
              </div>
            )}

            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-lg transition shadow-lg disabled:opacity-50"
              >
                {isSubmitting
                  ? 'A validar...'
                  : isPinConfigured === false
                  ? 'Definir PIN e Entrar'
                  : 'Entrar'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
