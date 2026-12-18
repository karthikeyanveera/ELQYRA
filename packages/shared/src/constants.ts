export const LMS_CATEGORIES = [
  'Programming',
  'Data Structures',
  'Web Development',
  'Database Management',
  'Computer Networks',
  'Operating Systems',
  'Artificial Intelligence',
  'Machine Learning',
  'Cloud Computing',
  'Cybersecurity',
  'Aptitude',
  'Communication',
] as const;

export const SUPPORTED_CODING_LANGUAGES = [
  { id: 'javascript', label: 'JavaScript (Node 24)', monaco: 'javascript' },
  { id: 'python', label: 'Python 3', monaco: 'python' },
  { id: 'java', label: 'Java 21', monaco: 'java' },
  { id: 'cpp', label: 'C++ 20', monaco: 'cpp' },
  { id: 'c', label: 'C 17', monaco: 'c' },
  { id: 'sql', label: 'SQL (PostgreSQL)', monaco: 'sql' },
] as const;

export const PLATFORM_TAGLINE = 'LEARN. BUILD. COMPETE. GET PLACED.';

export const INTERVIEW_TRACKS = [
  'DSA & Problem Solving',
  'Full-Stack Web',
  'Core CS / OS & DBMS',
  'System Design',
  'HR & Behavioral',
] as const;

export type InterviewTrack = (typeof INTERVIEW_TRACKS)[number];

export const INTERVIEW_DIFFICULTIES = [
  'Beginner',
  'Intermediate',
  'Placement Ready',
] as const;

export type InterviewDifficulty = (typeof INTERVIEW_DIFFICULTIES)[number];
