# ELQYRA REST API Reference (`/api/v1`)

- `GET /health` — Service health & status
- `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/verify-email`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/google`, `GET /auth/me`
- `GET /colleges/directory`, `GET /colleges`, `POST /colleges/onboard`, `GET /colleges/current`, `PATCH /colleges/current`, `POST /colleges/departments`, `PATCH /colleges/:id/subscription`
- `GET /users`, `POST /users`, `PATCH /users/me/profile`, `GET /users/audit-logs`
- `GET /lms/courses`, `GET /lms/courses/:id`, `POST /lms/courses`, `POST /lms/courses/:id/enroll`, `POST /lms/courses/:id/bookmark`, `POST /lms/courses/:id/lessons/:lessonId/complete`, `POST /lms/courses/:id/rate`
- `GET /coding/problems`, `GET /coding/problems/:id`, `POST /coding/submit`, `GET /coding/leaderboard`
- `GET /assessments`, `POST /assessments`, `GET /assessments/:id`, `POST /assessments/:id/submit`
- `POST /ai/assist`, `POST /ai/interviews/start`, `POST /ai/interviews/:id/evaluate`, `GET /ai/interviews`, `DELETE /ai/interviews/:id`
- `GET /careers/overview`, `POST /careers/roadmaps/generate`, `POST /careers/goals`, `PATCH /careers/goals/:id`
- `GET /resumes`, `POST /resumes`, `POST /resumes/projects`, `DELETE /resumes/projects/:id`
- `GET /placements/jobs`, `POST /placements/jobs`, `POST /placements/jobs/:id/apply`, `GET /placements/applications`, `PATCH /placements/applications/:id/status`, `GET /placements/drives`, `POST /placements/applications/:id/logbooks`
- `GET /engagement/hackathons`, `POST /engagement/hackathons`, `POST /engagement/hackathons/:id/register`, `GET /engagement/alumni`, `POST /engagement/mentorships`, `PATCH /engagement/mentorships/:id`, `GET /engagement/forum`, `POST /engagement/forum`, `POST /engagement/forum/:id/reply`, `GET /engagement/certificates`, `POST /engagement/certificates`, `GET /engagement/certificates/verify/:code`
- `GET /analytics/student-dashboard`, `GET /analytics/college-overview`, `GET /analytics/export/csv`
- `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`, `PATCH /notifications/preferences`
