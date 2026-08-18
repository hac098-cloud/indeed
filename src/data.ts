import type { Job } from './types';

export const jobs: Job[] = [
  {
    id: 'jn-001', title: 'Full Stack Software Engineer, AI Applications', company: 'Perplexity', logo: 'P',
    location: 'San Francisco, CA', salary: '$180K – $240K', schedule: 'Full-time', workplace: 'Hybrid',
    posted: '2 hours ago', match: 96, easyApply: true, tags: ['React', 'TypeScript', 'Python'],
    description: 'Build thoughtful AI-powered product experiences from prototype to production. You will own user-facing workflows, reliable APIs, and the systems that connect models to real customer needs.',
  },
  {
    id: 'jn-002', title: 'Founding Product Engineer', company: 'Granola', logo: 'G', location: 'New York, NY',
    salary: '$170K – $220K', schedule: 'Full-time', workplace: 'On-site', posted: 'Today', match: 93,
    easyApply: true, tags: ['Next.js', 'Node.js', 'LLMs'],
    description: 'Join a small team building an AI workspace used by ambitious teams. Ship polished product surfaces and shape the technical foundation as the company grows.',
  },
  {
    id: 'jn-003', title: 'Senior Frontend Engineer — AI', company: 'Notion', logo: 'N', location: 'Remote · US',
    salary: '$190K – $260K', schedule: 'Full-time', workplace: 'Remote', posted: '1 day ago', match: 89,
    easyApply: false, tags: ['React', 'Design systems', 'Performance'],
    description: 'Create fast, delightful interfaces for new AI capabilities. Partner closely with design, research, and infrastructure engineers to turn complex systems into approachable tools.',
  },
  {
    id: 'jn-004', title: 'Software Engineer, Agents', company: 'OpenAI', logo: 'O', location: 'San Francisco, CA',
    salary: '$210K – $310K', schedule: 'Full-time', workplace: 'Hybrid', posted: '2 days ago', match: 87,
    easyApply: false, tags: ['Python', 'React', 'Distributed systems'],
    description: 'Develop dependable agent experiences and the platform capabilities behind them. Work across the stack to make advanced AI useful, safe, and intuitive.',
  },
  {
    id: 'jn-005', title: 'Product Engineer', company: 'Linear', logo: 'L', location: 'Remote · Americas',
    salary: '$165K – $225K', schedule: 'Full-time', workplace: 'Remote', posted: '3 days ago', match: 84,
    easyApply: true, tags: ['TypeScript', 'GraphQL', 'Postgres'],
    description: 'Build high-craft collaboration tools for modern software teams. Own features end to end and continuously raise the bar for speed, quality, and usability.',
  },
];
