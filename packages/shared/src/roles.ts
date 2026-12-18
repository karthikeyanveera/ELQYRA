export const ROLES = [
  'SUPER_ADMIN',
  'COLLEGE_ADMIN',
  'PRINCIPAL',
  'HOD',
  'FACULTY',
  'PLACEMENT_OFFICER',
  'STUDENT',
  'ALUMNI',
  'COMPANY_RECRUITER',
] as const;

export type RoleName = (typeof ROLES)[number];

export const PERMISSIONS = [
  'platform:manage',
  'tenant:create',
  'tenant:manage',
  'tenant:read_analytics',
  'department:manage',
  'department:read_analytics',
  'user:manage',
  'course:create',
  'course:enroll',
  'assessment:create',
  'assessment:take',
  'coding:submit',
  'career:read_own',
  'career:mentor_ai',
  'interview:take',
  'resume:manage_own',
  'placement:manage',
  'placement:apply',
  'recruiter:manage_jobs',
  'recruiter:review_applicants',
  'internship:manage',
  'hackathon:create',
  'hackathon:participate',
  'alumni:mentor',
  'community:post',
  'community:moderate',
  'certificate:issue',
  'certificate:manage_own',
  'report:export',
  'audit:read',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<RoleName, readonly Permission[]> = {
  SUPER_ADMIN: PERMISSIONS,
  COLLEGE_ADMIN: [
    'tenant:manage',
    'tenant:read_analytics',
    'department:manage',
    'department:read_analytics',
    'user:manage',
    'course:create',
    'assessment:create',
    'placement:manage',
    'internship:manage',
    'hackathon:create',
    'community:moderate',
    'certificate:issue',
    'report:export',
    'audit:read',
  ],
  PRINCIPAL: [
    'tenant:read_analytics',
    'department:read_analytics',
    'report:export',
    'audit:read',
    'community:post',
  ],
  HOD: [
    'department:manage',
    'department:read_analytics',
    'course:create',
    'assessment:create',
    'internship:manage',
    'hackathon:create',
    'report:export',
    'community:post',
  ],
  FACULTY: [
    'department:read_analytics',
    'course:create',
    'assessment:create',
    'internship:manage',
    'hackathon:create',
    'certificate:issue',
    'community:post',
    'report:export',
  ],
  PLACEMENT_OFFICER: [
    'tenant:read_analytics',
    'department:read_analytics',
    'placement:manage',
    'internship:manage',
    'recruiter:review_applicants',
    'certificate:issue',
    'report:export',
    'community:post',
  ],
  STUDENT: [
    'course:enroll',
    'assessment:take',
    'coding:submit',
    'career:read_own',
    'career:mentor_ai',
    'interview:take',
    'resume:manage_own',
    'placement:apply',
    'hackathon:participate',
    'community:post',
    'certificate:manage_own',
  ],
  ALUMNI: [
    'alumni:mentor',
    'community:post',
    'hackathon:participate',
    'certificate:manage_own',
  ],
  COMPANY_RECRUITER: [
    'recruiter:manage_jobs',
    'recruiter:review_applicants',
    'internship:manage',
  ],
};

export function hasPermission(role: RoleName, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export const ROLE_LABELS: Record<RoleName, string> = {
  SUPER_ADMIN: 'Super Admin',
  COLLEGE_ADMIN: 'College Admin',
  PRINCIPAL: 'Principal',
  HOD: 'Head of Department',
  FACULTY: 'Faculty',
  PLACEMENT_OFFICER: 'Placement Officer',
  STUDENT: 'Student',
  ALUMNI: 'Alumni',
  COMPANY_RECRUITER: 'Company Recruiter',
};

export function getDefaultRouteForRole(role: RoleName): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return '/admin/super';
    case 'COMPANY_RECRUITER':
      return '/recruiter';
    default:
      return '/dashboard';
  }
}
