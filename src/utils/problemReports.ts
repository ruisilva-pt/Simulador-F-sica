/**
 * Registo local de problemas reportados pelos alunos para revisão do professor.
 * Guarda exclusivamente o texto da resposta, a estação e a data, sem dados pessoais.
 */

import { redactPersonalData } from './piiFilter';

const STORAGE_KEY = 'esv_problem_reports';
const MAX_REPORTS = 100;

export interface TeacherProblemReport {
  id: string;
  responseText: string;
  station: string;
  reportedAt: string;
}

export function getProblemReports(): TeacherProblemReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is TeacherProblemReport =>
          !!item &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.responseText === 'string' &&
          typeof item.station === 'string' &&
          typeof item.reportedAt === 'string'
      )
      .map((item) => ({
        id: item.id,
        responseText: item.responseText,
        station: item.station,
        reportedAt: item.reportedAt,
      }));
  } catch {
    return [];
  }
}

export function saveProblemReport(params: {
  responseText: string;
  station: string;
}): TeacherProblemReport {
  const cleanText = redactPersonalData(params.responseText.trim()).redactedText.slice(0, 3000);
  const report: TeacherProblemReport = {
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    responseText: cleanText,
    station: params.station.trim(),
    reportedAt: new Date().toISOString(),
  };

  try {
    const existing = getProblemReports();
    const next = [report, ...existing].slice(0, MAX_REPORTS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignorar falhas de armazenamento local
  }

  return report;
}

export function deleteProblemReport(reportId: string): TeacherProblemReport[] {
  const next = getProblemReports().filter((r) => r.id !== reportId);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignorar falhas de armazenamento local
  }
  return next;
}

export function clearProblemReports(): TeacherProblemReport[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorar falhas de armazenamento local
  }
  return [];
}
