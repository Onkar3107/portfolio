import type { ExperienceItem } from '../types/portfolio';

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'vardaan',
    role: 'Freelance Backend Developer',
    projectName: 'Vardaan — CSR Management Portal',
    organization: 'Zilla Parishad (Government Departments)',
    location: 'Sangli, Maharashtra',
    summary:
      'Developed and deployed Vardaan, a CSR management portal used by government departments to manage solar panel donation requests.',
    responsibilities: [
      'Designed and implemented 15+ REST APIs powering request intake, department workflows, and status tracking.',
      'Built JWT-based authentication and role-scoped endpoint access for administrative and departmental users.',
      'Integrated multilingual support and backend dashboard aggregations for solar panel donation request management.',
    ],
    stack: ['REST APIs', 'JWT Authentication', 'Multilingual Support', 'Backend Dashboards'],
    highlights: [
      { label: 'API Surface', value: '15+ REST APIs' },
      { label: 'Auth', value: 'JWT Authentication' },
      { label: 'Domain', value: 'Solar Panel CSR Portal' },
    ],
    repoUrl: 'https://github.com/paras1506/CSR-Health-Group',
  },
];
