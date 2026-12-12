import type { EngineeringNote } from '../types/portfolio';

export const ENGINEERING_NOTES: EngineeringNote[] = [
  {
    id: 'note-bullmq-202',
    title: 'Why HTTP 202 + BullMQ Matters for Media Uploads',
    relatedProject: 'videotube',
    topic: 'Async Queues & Latency',
    summary:
      'Keeping upload processing on the request thread ties up event-loop workers and causes client timeouts. Returning HTTP 202 Accepted after persisting a BullMQ job in Redis keeps API response times under 100ms while preserving retryability.',
    takeaways: [
      'Separate request validation (fast, synchronous) from media processing (slow, asynchronous).',
      'Use Redis Pub/Sub so WebSocket servers stay stateless across horizontal replicas.',
      'Multi-stage Docker builds strip build-time dev dependencies and cut image size by 80%.',
    ],
  },
  {
    id: 'note-sha-rag',
    title: 'Cutting Repeat RAG Inference Costs with SHA-Hash Caching',
    relatedProject: 'openpulse',
    topic: 'RAG Architecture & Cost Control',
    summary:
      'In repository analysis workflows, identical files and queries are frequently re-submitted. Hashing normalized inputs with SHA before calling Sentence Transformers or LLM synthesis avoids redundant inference and cuts repeat API costs by up to 90%.',
    takeaways: [
      'Isolate Python AI workloads (FastAPI) from Node.js auth/RBAC gateways.',
      'Deterministic content hashes outperform naive time-based caches when source code has not changed.',
      'Separate role models (Developer vs Recruiter) early in the PostgreSQL schema.',
    ],
  },
  {
    id: 'note-voice-filler',
    title: 'Eliminating Dead Air in Multi-Agent Voice Systems',
    relatedProject: 'voice-agent',
    topic: 'Telephony Webhooks & Agent Loops',
    summary:
      'Telephony callers perceive 3+ seconds of silence as a dropped call. Decoupling Twilio webhook acknowledgement from Google ADK reasoning via background tasks keeps conversations natural while a +10/-50 reward loop surfaces failure patterns.',
    takeaways: [
      'Return contextual filler responses immediately from the webhook handler.',
      'Keep agent responsibilities narrow via a hierarchical Root Dispatcher.',
      'Asymmetric penalties (-50 vs +10) highlight brittle call states for LLM self-reflection.',
    ],
  },
];
