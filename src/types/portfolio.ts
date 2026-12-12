export type SectionId =
  | 'home'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'achievements'
  | 'contact';

export type ProjectSlug = 'videotube' | 'openpulse' | 'voice-agent';

export type InterfaceMode = 'hybrid' | 'terminal' | 'recruiter';

export interface ProfileData {
  name: string;
  handle: string;
  terminalHost: string;
  role: string;
  statusText: string;
  heroSummary: string;
  heroHighlights: string[];
  aboutIntro: string[];
  engineeringFocus: string[];
  education: {
    institution: string;
    location: string;
    degree: string;
    cgpa: string;
    graduationYear: string;
    period: string;
  };
  contact: {
    email: string;
    github: string;
    githubHandle: string;
    linkedin: string;
    linkedinHandle: string;
  };
  resume: {
    /**
     * Place your PDF inside `public/` (e.g. `public/Onkar_Rane_Resume.pdf`)
     * and set `assetPath` to `'/Onkar_Rane_Resume.pdf'`.
     * Leave `null` until the actual PDF file is added so no broken link is served.
     */
    assetPath: string | null;
    suggestedFilename: string;
  };
}

export interface SkillGroup {
  id: string;
  label: string;
  cliKey: string;
  description: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  projectName: string;
  organization: string;
  location: string;
  summary: string;
  responsibilities: string[];
  stack: string[];
  highlights: { label: string; value: string }[];
  repoUrl?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  event: string;
  year?: string;
  category: string;
  note: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  role: string;
  detail: string;
  layer: 'client' | 'api' | 'async' | 'data' | 'ai';
  x: number;
  y: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label: string;
  dashed?: boolean;
}

export interface EngineeringDecision {
  title: string;
  chosen: string;
  alternatives: string;
  tradeOffs: string;
  failureHandling: string;
  futureImprovement: string;
  status: 'implemented' | 'illustrative-note';
}

export interface ProjectMetric {
  label: string;
  value: string;
  explanation: string;
  verified: boolean;
}

export interface ApiExample {
  id: string;
  title: string;
  method: 'GET' | 'POST' | 'PATCH';
  path: string;
  description: string;
  isIllustrative: boolean;
  requestHeaders: Record<string, string>;
  requestBody?: Record<string, unknown>;
  responseStatus: number;
  responseStatusText: string;
  responseHeaders: Record<string, string>;
  responseBody: Record<string, unknown>;
}

export interface ProjectMilestone {
  hash: string;
  scope: string;
  message: string;
  detail: string;
}

export interface ProjectData {
  slug: ProjectSlug;
  name: string;
  tagline: string;
  shortDescription: string;
  problemStatement: string;
  architectureSummary: string;
  accentLabel: string;
  stack: string[];
  challenges: string[];
  highlights: string[];
  metrics: ProjectMetric[];
  repoUrl: string;
  liveUrl?: string;
  diagram: {
    summary: string;
    nodes: DiagramNode[];
    edges: DiagramEdge[];
  };
  decisions: EngineeringDecision[];
  milestones: ProjectMilestone[];
  apiExamples: ApiExample[];
  systemMetadata: {
    runtime: string;
    architecturePattern: string;
    testSuite: string;
    containerization: string;
    dataSourceNote: string;
  };
}

export interface EngineeringNote {
  id: string;
  title: string;
  relatedProject: ProjectSlug | 'vardaan';
  topic: string;
  summary: string;
  takeaways: string[];
}
