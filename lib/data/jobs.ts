import type { Job } from '../types'

export const mockJobs: Job[] = [
  {
    id: '1',
    title: 'Senior Frontend Engineer',
    company: 'TechCorp',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary: '$150,000 - $200,000',
    description: 'We are looking for an experienced Frontend Engineer to join our team and help build the next generation of our web applications. You will work closely with designers and backend engineers to deliver high-quality user experiences.',
    requirements: [
      '5+ years of experience with React',
      'Strong TypeScript skills',
      'Experience with Next.js',
      'Understanding of web performance optimization',
      'Excellent communication skills',
    ],
    postedAt: '2026-03-28',
  },
  {
    id: '2',
    title: 'Full Stack Developer',
    company: 'StartupXYZ',
    location: 'New York, NY',
    type: 'Full-time',
    salary: '$120,000 - $160,000',
    description: 'Join our fast-growing startup as a Full Stack Developer. You will be responsible for building and maintaining our core platform, working on both frontend and backend systems.',
    requirements: [
      '3+ years of full stack development experience',
      'Proficiency in Node.js and React',
      'Experience with PostgreSQL or MongoDB',
      'Familiarity with AWS services',
      'Startup experience preferred',
    ],
    postedAt: '2026-03-25',
  },
  {
    id: '3',
    title: 'DevOps Engineer',
    company: 'CloudScale Inc',
    location: 'Remote',
    type: 'Remote',
    salary: '$130,000 - $170,000',
    description: 'We are seeking a skilled DevOps Engineer to help us scale our infrastructure. You will be responsible for CI/CD pipelines, infrastructure automation, and ensuring high availability of our systems.',
    requirements: [
      'Strong experience with AWS or GCP',
      'Proficiency in Terraform or CloudFormation',
      'Experience with Kubernetes and Docker',
      'Knowledge of monitoring and logging tools',
      'Scripting skills in Python or Bash',
    ],
    postedAt: '2026-03-30',
  },
  {
    id: '4',
    title: 'Product Designer',
    company: 'DesignHub',
    location: 'Los Angeles, CA',
    type: 'Full-time',
    salary: '$110,000 - $140,000',
    description: 'Looking for a creative Product Designer to help shape the user experience of our digital products. You will collaborate with product managers and engineers to create intuitive and beautiful interfaces.',
    requirements: [
      '4+ years of product design experience',
      'Proficiency in Figma',
      'Strong portfolio showcasing UX/UI work',
      'Experience conducting user research',
      'Understanding of design systems',
    ],
    postedAt: '2026-03-20',
  },
  {
    id: '5',
    title: 'Backend Engineer',
    company: 'DataFlow',
    location: 'Seattle, WA',
    type: 'Full-time',
    salary: '$140,000 - $180,000',
    description: 'Join our backend team to build scalable APIs and data pipelines. You will work on high-throughput systems that process millions of events daily.',
    requirements: [
      '5+ years of backend development experience',
      'Strong knowledge of Go or Python',
      'Experience with distributed systems',
      'Familiarity with message queues (Kafka, RabbitMQ)',
      'Database optimization skills',
    ],
    postedAt: '2026-03-22',
  },
  {
    id: '6',
    title: 'Mobile Developer',
    company: 'AppWorks',
    location: 'Austin, TX',
    type: 'Contract',
    salary: '$80/hour',
    description: 'We need a talented Mobile Developer to help build our iOS and Android applications. Experience with React Native or Flutter is required.',
    requirements: [
      '3+ years of mobile development experience',
      'Proficiency in React Native or Flutter',
      'Experience with native iOS/Android development',
      'Understanding of mobile UI/UX best practices',
      'App Store deployment experience',
    ],
    postedAt: '2026-03-27',
  },
  {
    id: '7',
    title: 'Data Scientist',
    company: 'AI Solutions',
    location: 'Boston, MA',
    type: 'Full-time',
    salary: '$130,000 - $170,000',
    description: 'Join our data science team to develop machine learning models and derive insights from large datasets. You will work on cutting-edge AI projects.',
    requirements: [
      'Masters or PhD in a quantitative field',
      'Strong Python and SQL skills',
      'Experience with ML frameworks (TensorFlow, PyTorch)',
      'Knowledge of statistical modeling',
      'Experience with big data technologies',
    ],
    postedAt: '2026-03-18',
  },
  {
    id: '8',
    title: 'Security Engineer',
    company: 'SecureNet',
    location: 'Washington, DC',
    type: 'Full-time',
    salary: '$145,000 - $185,000',
    description: 'We are looking for a Security Engineer to help protect our systems and data. You will be responsible for security assessments, incident response, and implementing security best practices.',
    requirements: [
      '4+ years of security engineering experience',
      'Knowledge of OWASP top 10',
      'Experience with penetration testing',
      'Familiarity with compliance frameworks (SOC2, HIPAA)',
      'Security certifications preferred (CISSP, CEH)',
    ],
    postedAt: '2026-03-15',
  },
  {
    id: '9',
    title: 'Technical Writer',
    company: 'DocuTech',
    location: 'Remote',
    type: 'Part-time',
    salary: '$50,000 - $70,000',
    description: 'Create clear and comprehensive technical documentation for our software products. You will work with engineers to understand complex systems and translate them into user-friendly guides.',
    requirements: [
      '2+ years of technical writing experience',
      'Strong writing and editing skills',
      'Ability to understand technical concepts',
      'Experience with documentation tools',
      'Software development background is a plus',
    ],
    postedAt: '2026-03-29',
  },
  {
    id: '10',
    title: 'Engineering Manager',
    company: 'GrowthLabs',
    location: 'Chicago, IL',
    type: 'Full-time',
    salary: '$180,000 - $220,000',
    description: 'Lead a team of talented engineers to deliver high-impact projects. You will be responsible for technical direction, team development, and cross-functional collaboration.',
    requirements: [
      '7+ years of software engineering experience',
      '2+ years of management experience',
      'Track record of shipping products',
      'Strong technical and leadership skills',
      'Experience with agile methodologies',
    ],
    postedAt: '2026-03-26',
  },
]

export function getJobs(filters?: {
  search?: string
  type?: string
  location?: string
}): Job[] {
  let filteredJobs = [...mockJobs]

  if (filters?.search) {
    const searchLower = filters.search.toLowerCase()
    filteredJobs = filteredJobs.filter(
      (job) =>
        job.title.toLowerCase().includes(searchLower) ||
        job.company.toLowerCase().includes(searchLower) ||
        job.description.toLowerCase().includes(searchLower)
    )
  }

  if (filters?.type && filters.type !== 'all') {
    filteredJobs = filteredJobs.filter((job) => job.type === filters.type)
  }

  if (filters?.location && filters.location !== 'all') {
    if (filters.location === 'Remote') {
      filteredJobs = filteredJobs.filter((job) => job.type === 'Remote')
    } else {
      filteredJobs = filteredJobs.filter((job) =>
        job.location.toLowerCase().includes(filters.location!.toLowerCase())
      )
    }
  }

  return filteredJobs
}

export function getJobById(id: string): Job | undefined {
  return mockJobs.find((job) => job.id === id)
}
