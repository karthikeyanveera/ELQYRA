export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  error: string;
  message: string;
  details?: ApiErrorDetail[];
}

export interface CollegeDirectoryItem {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  primaryColor: string;
  isDemo: boolean;
  departments: Array<{
    id: string;
    name: string;
    code: string;
  }>;
}

export interface ApiSuccessResponse<T, M = Record<string, unknown>> {
  data: T;
  meta: M;
}

export interface InterviewTurnDto {
  id: string;
  sessionId: string;
  questionIndex: number;
  questionText: string;
  expectedKeyPoints: string[];
  candidateAnswer: string | null;
  score: number | null;
  strengths: string[];
  improvements: string[];
  idealAnswerHint: string | null;
  createdAt: string;
}

export interface InterviewSessionDto {
  id: string;
  userId: string;
  tenantId: string | null;
  track: string;
  difficulty: string;
  targetRole: string;
  focusSkills: string[];
  status: string;
  overallScore: number | null;
  summaryFeedback: string | null;
  createdAt: string;
  completedAt: string | null;
  turns?: InterviewTurnDto[];
}
