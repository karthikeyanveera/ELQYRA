import {
  ApiSuccessResponse,
  InterviewDifficulty,
  InterviewSessionDto,
  InterviewTrack,
  InterviewTurnDto,
} from '@elqyra/shared';
import { apiRequest } from './api';

export interface SessionsListPayload {
  sessions: InterviewSessionDto[];
  analytics: {
    totalSessions: number;
    completedSessions: number;
    avgReadinessScore: number;
    byTrack: Array<{ track: string; attempts: number; avgScore: number | null }>;
    weakTopics: string[];
  };
  departmentSummary: {
    totalSessions: number;
    completedSessions: number;
    avgReadinessScore: number;
  } | null;
}

export function fetchInterviewSessions() {
  return apiRequest<ApiSuccessResponse<SessionsListPayload>>('/interviews/sessions');
}

export function fetchInterviewSessionDetail(sessionId: string) {
  return apiRequest<
    ApiSuccessResponse<
      {
        session: InterviewSessionDto & { turns: InterviewTurnDto[] };
        weakTopics: Array<{ questionIndex: number; score: number | null; improvements: string[] }>;
        actionPlan: string[];
      },
      { totalQuestions: number }
    >
  >(`/interviews/sessions/${sessionId}`);
}

export function startInterviewSession(payload: {
  track: InterviewTrack;
  difficulty: InterviewDifficulty;
  targetRole: string;
  focusSkills: string[];
}) {
  return apiRequest<
    ApiSuccessResponse<{
      session: InterviewSessionDto & { turns: InterviewTurnDto[] };
      currentTurn: InterviewTurnDto;
    }>
  >('/interviews/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function submitInterviewAnswer(
  sessionId: string,
  payload: { turnId?: string; answer: string }
) {
  return apiRequest<
    ApiSuccessResponse<{
      session: InterviewSessionDto;
      evaluatedTurn: InterviewTurnDto;
      nextTurn: InterviewTurnDto | null;
      isCompleted: boolean;
    }>
  >(`/interviews/sessions/${sessionId}/answer`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
