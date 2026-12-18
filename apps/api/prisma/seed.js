"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../src/config/db");
const client_1 = require("@prisma/client");
async function seedDatabase() {
    console.log('[ELQYRA Seed] Starting multi-college demo data seed...');
    const demoPasswordHash = await bcryptjs_1.default.hash('Elqyra@2026', 10);
    // 1. Global Super Admin (no tenantId)
    const superAdmin = await db_1.prisma.user.upsert({
        where: { email: 'superadmin@elqyra.edu' },
        update: {},
        create: {
            email: 'superadmin@elqyra.edu',
            passwordHash: demoPasswordHash,
            fullName: 'Arjun Rajendran (Super Admin)',
            role: client_1.UserRole.SUPER_ADMIN,
            isEmailVerified: true,
            isDemo: true,
        },
    });
    // 2. Two Multi-Tenant Colleges
    const mit = await db_1.prisma.tenant.upsert({
        where: { code: 'ELQ-MIT' },
        update: {},
        create: {
            name: 'Madras Institute of Technology (Demo)',
            code: 'ELQ-MIT',
            domain: 'mit.elqyra.edu',
            city: 'Chennai',
            state: 'Tamil Nadu',
            primaryColor: '#4F46E5',
            accentColor: '#7C3AED',
            planTier: 'ENTERPRISE',
            isDemo: true,
        },
    });
    const psg = await db_1.prisma.tenant.upsert({
        where: { code: 'ELQ-PSG' },
        update: {},
        create: {
            name: 'PSG College of Technology (Demo)',
            code: 'ELQ-PSG',
            domain: 'psg.elqyra.edu',
            city: 'Coimbatore',
            state: 'Tamil Nadu',
            primaryColor: '#3730A3',
            accentColor: '#6D28D9',
            planTier: 'ENTERPRISE',
            isDemo: true,
        },
    });
    for (const tenant of [mit, psg]) {
        await db_1.prisma.subscription.upsert({
            where: { tenantId: tenant.id },
            update: {},
            create: {
                tenantId: tenant.id,
                planTier: 'ENTERPRISE',
                status: 'ACTIVE',
                maxStudents: 8000,
                aiTokensUsed: 145000,
                currentPeriodEnd: new Date('2027-06-30'),
            },
        });
        await db_1.prisma.academicYear.upsert({
            where: { tenantId_label: { tenantId: tenant.id, label: '2026-2027' } },
            update: {},
            create: {
                tenantId: tenant.id,
                label: '2026-2027',
                startDate: new Date('2026-07-01'),
                endDate: new Date('2027-05-31'),
                isCurrent: true,
            },
        });
    }
    // Departments
    const mitCse = await db_1.prisma.department.upsert({
        where: { tenantId_code: { tenantId: mit.id, code: 'CSE' } },
        update: {},
        create: { tenantId: mit.id, name: 'Computer Science and Engineering', code: 'CSE' },
    });
    const mitIt = await db_1.prisma.department.upsert({
        where: { tenantId_code: { tenantId: mit.id, code: 'IT' } },
        update: {},
        create: { tenantId: mit.id, name: 'Information Technology', code: 'IT' },
    });
    const mitEce = await db_1.prisma.department.upsert({
        where: { tenantId_code: { tenantId: mit.id, code: 'ECE' } },
        update: {},
        create: { tenantId: mit.id, name: 'Electronics and Communication', code: 'ECE' },
    });
    const psgCse = await db_1.prisma.department.upsert({
        where: { tenantId_code: { tenantId: psg.id, code: 'CSE' } },
        update: {},
        create: { tenantId: psg.id, name: 'Computer Science and Engineering', code: 'CSE' },
    });
    // 3. Role Accounts for ELQ-MIT & ELQ-PSG
    const upsertUser = async (data) => {
        return db_1.prisma.user.upsert({
            where: { email: data.email },
            update: {},
            create: {
                email: data.email,
                passwordHash: demoPasswordHash,
                fullName: data.fullName,
                role: data.role,
                tenantId: data.tenantId ?? null,
                departmentId: data.departmentId ?? null,
                isEmailVerified: true,
                isDemo: true,
            },
        });
    };
    const mitAdmin = await upsertUser({
        email: 'admin@mit.elqyra.edu',
        fullName: 'Dr. Kavitha Sundaram',
        role: client_1.UserRole.COLLEGE_ADMIN,
        tenantId: mit.id,
    });
    const psgAdmin = await upsertUser({
        email: 'admin@psg.elqyra.edu',
        fullName: 'Dr. Balasubramanian R',
        role: client_1.UserRole.COLLEGE_ADMIN,
        tenantId: psg.id,
    });
    const mitPrincipal = await upsertUser({
        email: 'principal@mit.elqyra.edu',
        fullName: 'Prof. Natarajan Venkat',
        role: client_1.UserRole.PRINCIPAL,
        tenantId: mit.id,
    });
    const mitHod = await upsertUser({
        email: 'hod.cse@mit.elqyra.edu',
        fullName: 'Dr. Meenakshi Iyer',
        role: client_1.UserRole.HOD,
        tenantId: mit.id,
        departmentId: mitCse.id,
    });
    const mitFaculty = await upsertUser({
        email: 'faculty@mit.elqyra.edu',
        fullName: 'Prof. Karthik Subramanian',
        role: client_1.UserRole.FACULTY,
        tenantId: mit.id,
        departmentId: mitCse.id,
    });
    await db_1.prisma.facultyProfile.upsert({
        where: { userId: mitFaculty.id },
        update: {},
        create: {
            userId: mitFaculty.id,
            tenantId: mit.id,
            designation: 'Associate Professor',
            specialization: 'Distributed Systems & Algorithms',
            employeeCode: 'MIT-CSE-042',
        },
    });
    const mitPlacement = await upsertUser({
        email: 'placement@mit.elqyra.edu',
        fullName: 'Anitha Krishnan (TPO)',
        role: client_1.UserRole.PLACEMENT_OFFICER,
        tenantId: mit.id,
    });
    // Students in MIT and PSG
    const studentPrimary = await upsertUser({
        email: 'student@mit.elqyra.edu',
        fullName: 'Divya Bharathi S',
        role: client_1.UserRole.STUDENT,
        tenantId: mit.id,
        departmentId: mitCse.id,
    });
    const student2 = await upsertUser({
        email: 'praveen@mit.elqyra.edu',
        fullName: 'Praveen Kumar M',
        role: client_1.UserRole.STUDENT,
        tenantId: mit.id,
        departmentId: mitIt.id,
    });
    const psgStudent = await upsertUser({
        email: 'student@psg.elqyra.edu',
        fullName: 'Sanjay Narayanan',
        role: client_1.UserRole.STUDENT,
        tenantId: psg.id,
        departmentId: psgCse.id,
    });
    const sp1 = await db_1.prisma.studentProfile.upsert({
        where: { userId: studentPrimary.id },
        update: {},
        create: {
            userId: studentPrimary.id,
            tenantId: mit.id,
            rollNumber: '2023CSE014',
            graduationYear: 2027,
            currentSemester: 6,
            cgpa: 8.72,
            activeBacklogs: 0,
            attendancePct: 92.5,
            targetRole: 'Full-Stack Java & Cloud Engineer',
            careerInterests: ['Java', 'Spring Boot', 'React', 'System Design'],
            xpPoints: 1420,
            level: 6,
            codingStreak: 14,
            longestStreak: 21,
            dailyGoalMinutes: 60,
            placementReadiness: 79,
            profileCompleteness: 90,
            githubUsername: 'divyabharathi-dev',
            bio: 'B.E. CSE student building cloud-native Java & TypeScript applications.',
        },
    });
    await db_1.prisma.studentProfile.upsert({
        where: { userId: student2.id },
        update: {},
        create: {
            userId: student2.id,
            tenantId: mit.id,
            rollNumber: '2023IT029',
            graduationYear: 2027,
            currentSemester: 6,
            cgpa: 7.45,
            activeBacklogs: 1,
            attendancePct: 81.0,
            targetRole: 'Data Analyst',
            careerInterests: ['Python', 'SQL', 'Machine Learning'],
            xpPoints: 890,
            level: 4,
            codingStreak: 5,
            longestStreak: 10,
            placementReadiness: 62,
            profileCompleteness: 78,
        },
    });
    await db_1.prisma.studentProfile.upsert({
        where: { userId: psgStudent.id },
        update: {},
        create: {
            userId: psgStudent.id,
            tenantId: psg.id,
            rollNumber: '2023PSGCSE102',
            graduationYear: 2027,
            currentSemester: 6,
            cgpa: 9.05,
            activeBacklogs: 0,
            attendancePct: 95.0,
            targetRole: 'AI/ML Engineer',
            careerInterests: ['Python', 'PyTorch', 'Cloud Computing'],
            xpPoints: 1650,
            level: 7,
            codingStreak: 19,
            longestStreak: 25,
            placementReadiness: 84,
            profileCompleteness: 95,
        },
    });
    // Alumni & Recruiter
    const alumniUser = await upsertUser({
        email: 'alumni@mit.elqyra.edu',
        fullName: 'Vikramaditya Rao (2022 Batch)',
        role: client_1.UserRole.ALUMNI,
        tenantId: mit.id,
        departmentId: mitCse.id,
    });
    await db_1.prisma.alumniProfile.upsert({
        where: { userId: alumniUser.id },
        update: {},
        create: {
            userId: alumniUser.id,
            tenantId: mit.id,
            graduationYear: 2022,
            currentCompany: 'Zoho Corporation',
            currentRole: 'Member Technical Staff',
            isVerified: true,
            openToMentor: true,
            referralsOpen: true,
            bio: 'Helping MIT juniors crack product engineering interviews.',
        },
    });
    const recruiterUser = await upsertUser({
        email: 'recruiter@techcorp.com',
        fullName: 'Neha Sharma (TechCorp Talent)',
        role: client_1.UserRole.COMPANY_RECRUITER,
        tenantId: null,
    });
    const companyZoho = await db_1.prisma.company.upsert({
        where: { slug: 'zoho-corp' },
        update: {},
        create: {
            name: 'Zoho Corporation (Demo)',
            slug: 'zoho-corp',
            industry: 'Enterprise SaaS',
            website: 'https://www.zoho.com',
            headquarters: 'Chennai, India',
            description: 'Global SaaS leader hiring full-stack and systems engineers across Tamil Nadu.',
            isVerified: true,
            isDemo: true,
        },
    });
    const companyTechCorp = await db_1.prisma.company.upsert({
        where: { slug: 'techcorp-cloud' },
        update: {},
        create: {
            name: 'TechCorp Cloud Systems (Demo)',
            slug: 'techcorp-cloud',
            industry: 'Cloud & AI Infrastructure',
            website: 'https://techcorp.example.com',
            headquarters: 'Bengaluru, India',
            description: 'Enterprise cloud platform hiring software & AI engineering graduates.',
            isVerified: true,
            isDemo: true,
        },
    });
    await db_1.prisma.companyRecruiterProfile.upsert({
        where: { userId: recruiterUser.id },
        update: {},
        create: {
            userId: recruiterUser.id,
            companyId: companyTechCorp.id,
            designation: 'Senior Technical Recruiter',
            isVerified: true,
        },
    });
    // 4. Skills & StudentSkills
    const skillDefs = [
        { name: 'Java & OOP', category: 'Programming' },
        { name: 'Data Structures & Algorithms', category: 'Data Structures' },
        { name: 'SQL & PostgreSQL', category: 'Database Management' },
        { name: 'Spring Boot & REST APIs', category: 'Web Development' },
        { name: 'TypeScript & React', category: 'Web Development' },
        { name: 'Quantitative Aptitude', category: 'Aptitude' },
        { name: 'Technical Communication', category: 'Communication' },
    ];
    const skillMap = new Map();
    for (const s of skillDefs) {
        const sk = await db_1.prisma.skill.upsert({
            where: { name: s.name },
            update: {},
            create: s,
        });
        skillMap.set(s.name, sk.id);
    }
    const initialSkillScores = [
        ['Java & OOP', 84],
        ['Data Structures & Algorithms', 72],
        ['SQL & PostgreSQL', 78],
        ['Spring Boot & REST APIs', 62],
        ['TypeScript & React', 80],
        ['Quantitative Aptitude', 76],
        ['Technical Communication', 68],
    ];
    for (const [name, proficiency] of initialSkillScores) {
        const skillId = skillMap.get(name);
        await db_1.prisma.studentSkill.upsert({
            where: { studentId_skillId: { studentId: sp1.id, skillId } },
            update: {},
            create: { studentId: sp1.id, skillId, proficiency, source: 'ASSESSMENT' },
        });
    }
    // 5. LMS Courses & Lessons
    const coursesData = [
        {
            slug: 'java-spring-boot-enterprise',
            title: 'Java, OOP & Spring Boot Microservices',
            category: 'Programming',
            difficulty: 'INTERMEDIATE',
            estimatedHours: 24,
            description: 'Master Java 21, Collections, Streams, Spring Boot 3 REST APIs, JPA, and production patterns.',
            lessons: [
                { title: 'JVM Internals & OOP Design Principles', contentType: 'VIDEO', durationMinutes: 25, contentMarkdown: '## JVM & OOP\nUnderstand heap/stack memory, SOLID design, and immutability in Java.' },
                { title: 'Collections Framework & Streams API', contentType: 'INTERACTIVE', durationMinutes: 30, contentMarkdown: '## Collections\nCompare `ArrayList`, `HashMap`, `ConcurrentHashMap`, and Stream pipelines.' },
                { title: 'Building REST APIs with Spring Boot', contentType: 'PDF', durationMinutes: 35, contentMarkdown: '## Spring Boot\nControllers, DTO validation, exception handling, and PostgreSQL integration.' },
            ],
        },
        {
            slug: 'dsa-interview-mastery',
            title: 'Data Structures & Algorithms for Product Interviews',
            category: 'Data Structures',
            difficulty: 'INTERMEDIATE',
            estimatedHours: 32,
            description: 'Arrays, Trees, Graphs, Dynamic Programming, and Sliding Window patterns tested by top recruiters.',
            lessons: [
                { title: 'Complexity Analysis & Two Pointers', contentType: 'INTERACTIVE', durationMinutes: 20, contentMarkdown: '## Big-O & Two Pointers\nAnalyze time/space bounds and solve linear-time array partitioning.' },
                { title: 'Trees, BFS/DFS & Shortest Paths', contentType: 'VIDEO', durationMinutes: 40, contentMarkdown: '## Graph Traversal\nImplement BFS, DFS, and Dijkstra with adjacency lists.' },
            ],
        },
        {
            slug: 'postgresql-system-design',
            title: 'Database Management & SQL Query Optimization',
            category: 'Database Management',
            difficulty: 'BEGINNER',
            estimatedHours: 16,
            description: 'Relational normalization, indexing, joins, window functions, and multi-tenant Row Level Security.',
            lessons: [
                { title: 'Normalization & B-Tree Indexing', contentType: 'ARTICLE', durationMinutes: 25, contentMarkdown: '## Indexing\nUse `EXPLAIN ANALYZE` to eliminate sequential scans.' },
            ],
        },
        {
            slug: 'quantitative-aptitude-sprint',
            title: 'Placement Aptitude & Logical Reasoning Sprint',
            category: 'Aptitude',
            difficulty: 'BEGINNER',
            estimatedHours: 14,
            description: 'Time & Work, Probability, Permutations, Data Interpretation, and Syllogisms.',
            lessons: [
                { title: 'Speed Math, Percentages & Ratios', contentType: 'INTERACTIVE', durationMinutes: 20, contentMarkdown: '## Speed Math\nMental ratio shortcuts for campus placement tests.' },
            ],
        },
    ];
    for (const c of coursesData) {
        const existing = await db_1.prisma.course.findUnique({ where: { slug: c.slug } });
        if (!existing) {
            const created = await db_1.prisma.course.create({
                data: {
                    tenantId: mit.id,
                    departmentId: mitCse.id,
                    instructorId: mitFaculty.id,
                    title: c.title,
                    slug: c.slug,
                    category: c.category,
                    difficulty: c.difficulty,
                    description: c.description,
                    estimatedHours: c.estimatedHours,
                    isGlobal: true,
                    lessons: {
                        create: c.lessons.map((l, idx) => ({
                            title: l.title,
                            contentType: l.contentType,
                            contentMarkdown: l.contentMarkdown,
                            durationMinutes: l.durationMinutes,
                            orderIndex: idx,
                        })),
                    },
                },
                include: { lessons: true },
            });
            if (c.slug === 'java-spring-boot-enterprise') {
                await db_1.prisma.enrollment.create({
                    data: {
                        userId: studentPrimary.id,
                        courseId: created.id,
                        completedLessons: [created.lessons[0].id],
                        progressPct: 33,
                        isBookmarked: true,
                    },
                });
            }
        }
    }
    // 6. Coding Problems
    const problemsData = [
        {
            slug: 'two-sum-indices',
            title: 'Two Sum Indices',
            difficulty: 'EASY',
            topic: 'Arrays & Hashing',
            companyTags: ['Zoho', 'Amazon', 'TCS Digital'],
            isDaily: true,
            xpReward: 50,
            description: 'Given JSON input `{ "nums": number[], "target": number }`, return the 0-based indices `[i, j]` of the two numbers that add up to `target`.',
            constraints: '2 <= nums.length <= 10^4. Exactly one valid solution exists.',
            starterCode: {
                javascript: `function solve(input) {\n  const { nums, target } = input;\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (map.has(need)) return [map.get(need), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
                python: `def solve(data):\n    nums, target = data["nums"], data["target"]\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []`,
                java: `// Implement int[] twoSum(int[] nums, int target)`,
                cpp: `// Implement vector<int> twoSum(vector<int>& nums, int target)`,
                c: `// Implement twoSum`,
                sql: `-- Use JavaScript/Python for algorithmic problems`,
            },
            testCases: [
                { input: { nums: [2, 7, 11, 15], target: 9 }, expectedOutput: [0, 1], isHidden: false },
                { input: { nums: [3, 2, 4], target: 6 }, expectedOutput: [1, 2], isHidden: false },
                { input: { nums: [3, 3], target: 6 }, expectedOutput: [0, 1], isHidden: true },
            ],
            editorial: 'Use a hash map storing value -> index as you scan once for O(n) time and O(n) space.',
        },
        {
            slug: 'valid-parentheses-check',
            title: 'Balanced Brackets Validator',
            difficulty: 'MEDIUM',
            topic: 'Stacks',
            companyTags: ['Zoho', 'Freshworks', 'TechCorp'],
            isDaily: false,
            xpReward: 60,
            description: 'Given `{ "s": string }` containing `()[]{}`, return `true` if brackets are properly nested and balanced, otherwise `false`.',
            constraints: '1 <= s.length <= 10^4.',
            starterCode: {
                javascript: `function solve(input) {\n  const { s } = input;\n  const stack = [];\n  const pairs = { ')': '(', ']': '[', '}': '{' };\n  for (const ch of s) {\n    if ('([{'.includes(ch)) stack.push(ch);\n    else if (stack.pop() !== pairs[ch]) return false;\n  }\n  return stack.length === 0;\n}`,
                python: `def solve(data):\n    s = data["s"]\n    stack = []\n    pairs = {')': '(', ']': '[', '}': '{'}\n    for ch in s:\n        if ch in '([{': stack.append(ch)\n        elif not stack or stack.pop() != pairs[ch]: return False\n    return len(stack) == 0`,
                java: `// Stack based bracket validator`,
                cpp: `// Stack based bracket validator`,
                c: `// Stack based bracket validator`,
                sql: `-- Not applicable`,
            },
            testCases: [
                { input: { s: '({[]})' }, expectedOutput: true, isHidden: false },
                { input: { s: '([)]' }, expectedOutput: false, isHidden: false },
                { input: { s: '((())){}[]' }, expectedOutput: true, isHidden: true },
            ],
            editorial: 'Push opening brackets onto a stack and pop to match each closing bracket in O(n) time.',
        },
    ];
    for (const p of problemsData) {
        await db_1.prisma.codingProblem.upsert({
            where: { slug: p.slug },
            update: {},
            create: p,
        });
    }
    // 7. Aptitude & Technical Assessment
    const existingAssessment = await db_1.prisma.assessment.findFirst({
        where: { tenantId: mit.id, title: 'Campus Placement Readiness Diagnostic (Demo)' },
    });
    if (!existingAssessment) {
        await db_1.prisma.assessment.create({
            data: {
                tenantId: mit.id,
                departmentId: mitCse.id,
                createdByUserId: mitFaculty.id,
                title: 'Campus Placement Readiness Diagnostic (Demo)',
                category: 'QUANTITATIVE_APTITUDE',
                durationMinutes: 25,
                negativeMarking: 0.25,
                randomizeQuestions: true,
                proctoringEnabled: true,
                questions: {
                    create: [
                        {
                            prompt: 'A train running at 72 km/hr crosses a pole in 15 seconds. What is the length of the train?',
                            topic: 'Time, Speed & Distance',
                            difficulty: 'EASY',
                            options: ['250 m', '300 m', '320 m', '360 m'],
                            correctAnswer: '300 m',
                            explanation: '72 km/hr = 20 m/s. Length = 20 * 15 = 300 m.',
                            marks: 2,
                        },
                        {
                            prompt: 'What is the worst-case time complexity of looking up a key in a balanced Binary Search Tree (AVL)?',
                            topic: 'Data Structures',
                            difficulty: 'MEDIUM',
                            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
                            correctAnswer: 'O(log n)',
                            explanation: 'Height of a balanced AVL tree is O(log n).',
                            marks: 2,
                        },
                        {
                            prompt: 'Which HTTP status code indicates a request succeeded and a new resource was created?',
                            topic: 'Web & REST APIs',
                            difficulty: 'EASY',
                            options: ['200 OK', '201 Created', '204 No Content', '409 Conflict'],
                            correctAnswer: '201 Created',
                            explanation: 'HTTP 201 indicates resource creation.',
                            marks: 2,
                        },
                    ],
                },
            },
        });
    }
    // 8. Jobs, Internships & Placement Drives
    const existingJob = await db_1.prisma.jobPosting.findFirst({
        where: { companyId: companyZoho.id, title: 'Software Engineer — Full Stack (2027 Batch)' },
    });
    if (!existingJob) {
        const zohoJob = await db_1.prisma.jobPosting.create({
            data: {
                companyId: companyZoho.id,
                tenantId: null,
                title: 'Software Engineer — Full Stack (2027 Batch)',
                jobType: 'FULL_TIME',
                location: 'Chennai, Tamil Nadu',
                isRemote: false,
                salaryMinLpa: 8.4,
                salaryMaxLpa: 12.0,
                minCgpa: 7.5,
                maxBacklogs: 0,
                allowedDepartments: ['CSE', 'IT', 'ECE'],
                eligibleGraduationYears: [2027],
                requiredSkills: ['Java & OOP', 'Data Structures & Algorithms', 'SQL & PostgreSQL'],
                description: 'Build scalable SaaS products powering 100M+ users globally.',
                deadline: new Date('2027-02-15'),
            },
        });
        await db_1.prisma.placementDrive.create({
            data: {
                tenantId: mit.id,
                companyId: companyZoho.id,
                jobId: zohoJob.id,
                driveDate: new Date('2027-01-20T09:30:00Z'),
                venue: 'MIT Placement Auditorium & Lab Block 2',
                status: 'UPCOMING',
            },
        });
        await db_1.prisma.jobPosting.create({
            data: {
                companyId: companyTechCorp.id,
                tenantId: null,
                title: 'Cloud & AI Engineering Intern (Summer 2027)',
                jobType: 'INTERNSHIP',
                location: 'Bengaluru (Hybrid)',
                isRemote: true,
                stipendMonthly: 45000,
                durationMonths: 6,
                minCgpa: 8.0,
                maxBacklogs: 0,
                allowedDepartments: ['CSE', 'IT'],
                eligibleGraduationYears: [2027],
                requiredSkills: ['TypeScript & React', 'SQL & PostgreSQL'],
                description: '6-month paid internship with PPO opportunity in Cloud & GenAI engineering.',
                deadline: new Date('2027-03-01'),
            },
        });
    }
    // 9. Gamification Badges, Hackathons, Forum & Notifications
    const badges = [
        { code: 'STREAK_7', name: '7-Day Code Streak', description: 'Solved problems for 7 consecutive days', icon: 'flame', xpRequired: 200 },
        { code: 'DSA_BUILDER', name: 'Algorithm Architect', description: 'Solved 10+ coding challenges with verified test cases', icon: 'code', xpRequired: 500 },
        { code: 'CAREER_READY', name: 'Interview Trailblazer', description: 'Completed AI Mock Interview & ATS Resume review', icon: 'award', xpRequired: 1000 },
    ];
    for (const b of badges) {
        const badge = await db_1.prisma.badge.upsert({
            where: { code: b.code },
            update: {},
            create: b,
        });
        if (b.code !== 'CAREER_READY') {
            await db_1.prisma.userBadge.upsert({
                where: { userId_badgeId: { userId: studentPrimary.id, badgeId: badge.id } },
                update: {},
                create: { userId: studentPrimary.id, badgeId: badge.id },
            });
        }
    }
    const existingHackathon = await db_1.prisma.hackathon.findFirst({
        where: { title: 'ELQYRA National Campus AI Hack 2027' },
    });
    if (!existingHackathon) {
        await db_1.prisma.hackathon.create({
            data: {
                tenantId: null,
                title: 'ELQYRA National Campus AI Hack 2027',
                theme: 'AI for Education, Healthcare & FinTech',
                scope: 'NATIONAL',
                prizePool: 'INR 5,00,000 + Fast-Track Interviews',
                problemStatements: [
                    'Intelligent Vernacular Learning Assistant for Engineering Students',
                    'Real-time Campus Energy & Sustainability Optimizer',
                ],
                startsAt: new Date('2027-01-10'),
                endsAt: new Date('2027-01-12'),
                status: 'REGISTRATION_OPEN',
            },
        });
    }
    const existingPost = await db_1.prisma.forumPost.findFirst({
        where: { tenantId: mit.id, title: 'How to prepare for Zoho Round 2 & 3 LLD?' },
    });
    if (!existingPost) {
        await db_1.prisma.forumPost.create({
            data: {
                tenantId: mit.id,
                authorId: alumniUser.id,
                category: 'SUCCESS_STORY',
                title: 'How to prepare for Zoho Round 2 & 3 LLD?',
                body: 'Focus on clean OOP modular design (parking lot, railway booking, invoice engine) without external frameworks and strong edge-case handling.',
                tags: ['Zoho', 'LLD', 'Placement'],
                upvotes: 28,
            },
        });
    }
    const existingNotif = await db_1.prisma.notification.findFirst({
        where: { userId: studentPrimary.id },
    });
    if (!existingNotif) {
        await db_1.prisma.notification.createMany({
            data: [
                {
                    userId: studentPrimary.id,
                    type: 'PLACEMENT',
                    title: 'Eligible for Zoho Corporation Drive',
                    message: 'Your CGPA (8.72) and 0 backlogs meet all requirements for Software Engineer — Full Stack.',
                    link: '/placements',
                },
                {
                    userId: studentPrimary.id,
                    type: 'ASSESSMENT',
                    title: 'Campus Placement Readiness Diagnostic Open',
                    message: 'Complete the 25-minute diagnostic assessment to update your AI Skill Gap profile.',
                    link: '/assessments',
                },
            ],
        });
    }
    await db_1.prisma.globalAnnouncement.upsert({
        where: { id: '00000000-0000-0000-0000-000000000001' },
        update: {},
        create: {
            id: '00000000-0000-0000-0000-000000000001',
            title: 'Welcome to ELQYRA Enterprise Platform',
            message: 'Demo colleges ELQ-MIT & ELQ-PSG are active. Demo data is clearly tagged.',
            severity: 'INFO',
        },
    });
    console.log('[ELQYRA Seed] Completed successfully!');
    console.log('  Demo Super Admin : superadmin@elqyra.edu / Elqyra@2026');
    console.log('  Demo MIT Admin   : admin@mit.elqyra.edu / Elqyra@2026');
    console.log('  Demo MIT Student : student@mit.elqyra.edu / Elqyra@2026');
    console.log('  Demo PSG Student : student@psg.elqyra.edu / Elqyra@2026');
    console.log('  Demo Faculty     : faculty@mit.elqyra.edu / Elqyra@2026');
    console.log('  Demo TPO         : placement@mit.elqyra.edu / Elqyra@2026');
    console.log('  Demo Recruiter   : recruiter@techcorp.com / Elqyra@2026');
    void superAdmin;
    void mitAdmin;
    void psgAdmin;
    void mitPrincipal;
    void mitHod;
    void mitPlacement;
    void mitEce;
}
if (require.main === module) {
    seedDatabase()
        .catch((err) => {
        console.error('[ELQYRA Seed] Error:', err);
        process.exit(1);
    })
        .finally(async () => {
        await db_1.prisma.$disconnect();
    });
}
