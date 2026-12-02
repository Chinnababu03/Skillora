import type { DifficultyLevel } from '../../domain/enums';

export interface CuratedCatalogCourse {
  id: string;
  title: string;
  provider: string;
  track: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  url: string;
  description: string;
  tags: string[];
}

export const CURATED_PUBLIC_LIBRARY: CuratedCatalogCourse[] = [
  {
    id: 'catalog-de-bigquery',
    title: 'Google Cloud BigQuery & Analytical SQL',
    provider: 'Google Cloud Docs',
    track: 'Data Engineering',
    difficulty: 'intermediate',
    estimatedMinutes: 360,
    url: 'https://cloud.google.com/bigquery/docs/introduction',
    description:
      'Master analytical SQL, window functions, partitioning, clustering, and cost optimization on BigQuery.',
    tags: ['sql', 'bigquery', 'data-engineering'],
  },
  {
    id: 'catalog-fs-react',
    title: 'Full-Stack React & TypeScript Architecture',
    provider: 'React Docs & MDN',
    track: 'Full-Stack Web',
    difficulty: 'intermediate',
    estimatedMinutes: 480,
    url: 'https://react.dev/learn',
    description:
      'Build accessible, type-safe web applications with modern React, state management, and REST/API integration.',
    tags: ['react', 'typescript', 'web'],
  },
  {
    id: 'catalog-ai-llm',
    title: 'Practical Deep Learning & LLM Engineering',
    provider: 'fast.ai',
    track: 'AI / ML Engineering',
    difficulty: 'intermediate',
    estimatedMinutes: 600,
    url: 'https://course.fast.ai/',
    description:
      'Hands-on neural networks, embeddings, evaluation harnesses, and production ML deployment.',
    tags: ['ai', 'ml', 'python'],
  },
  {
    id: 'catalog-cloud-run',
    title: 'GCP Cloud Run, Containers & DevOps',
    provider: 'Google Cloud',
    track: 'Cloud & DevOps',
    difficulty: 'beginner',
    estimatedMinutes: 240,
    url: 'https://cloud.google.com/run/docs',
    description:
      'Containerize web apps with Docker, configure CI/CD pipelines, and deploy serverless workloads on Cloud Run.',
    tags: ['gcp', 'cloud-run', 'docker'],
  },
];
