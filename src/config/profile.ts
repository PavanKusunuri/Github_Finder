// Edit this file to change what the Showcase page puts up front.
// Skills, languages and repositories are read live from GitHub, so they are not listed here.

export const owner = {
  login: 'PavanKusunuri',
  name: 'Pavan Kusunuri',
}

export interface FeaturedProject {
  name: string
  url: string
  summary: string
  tags: string[]
}

export const featuredProjects: FeaturedProject[] = [
  {
    name: 'ScaleLab',
    url: 'https://scalelab-chi.vercel.app',
    summary:
      'Learn engineering by breaking things: interactive simulations, case studies and challenges across frontend, backend and system design.',
    tags: ['Interactive labs', 'System design'],
  },
  {
    name: 'AlgoLab',
    url: 'https://algolab-mu.vercel.app',
    summary:
      'Learn data structures and algorithms with animated visualizations, a roadmap and practice questions.',
    tags: ['Visualizations', 'Algorithms'],
  },
]
