// ============================================================================
// CV DATA — PLACEHOLDER CONTENT
// Swap in your real CV text, links, experience, and education here anytime.
// ============================================================================

export const cvData = {
  isPlaceholder: true,
  name: 'Matej Abramović',
  role: 'Software Engineer · Systems, Graphics & Full-Stack Builder',
  location: 'Pula / Premantura, Croatia',
  university: 'Juraj Dobrila University of Pula',
  githubUrl: 'https://github.com/maabra',
  email: 'placeholder@matejabramovic.dev',
  summary:
    'Master’s student and hands-on software engineer who builds from the metal up — from classical computer vision pipelines and Unity C# vehicle physics to distributed Docker/DynamoDB backends, custom MVCC databases, and zero-dependency web studios. (Placeholder bio — drop your CV text into src/data/cv.js to update.)',
  highlights: [
    { label: 'Focus', value: 'Computer Vision · C# / Unity · Distributed Systems · Web 3D' },
    { label: 'Thesis (2026)', value: 'Bottle Detection & Liquid-Level Estimation (OpenCV / Classical CV)' },
    { label: 'Languages', value: 'C#, Python, JavaScript / TypeScript, Haskell, C, HTML/CSS' },
    { label: 'Approach', value: 'Interactive tools, deterministic systems, zero-bloat craftsmanship' },
  ],
  education: [
    {
      period: '2024 – 2026 (Placeholder)',
      title: 'M.Sc. in Informatics / Computer Science',
      org: 'Juraj Dobrila University of Pula',
      details:
        'Master’s thesis on industrial bottle fill-level detection comparing CIELAB/RGB Euclidean gradients, K-means clustering, and Chan–Vese segmentation. Coursework in Distributed Systems, Functional Programming (Haskell), and Web Applications.',
    },
    {
      period: '2020 – 2024 (Placeholder)',
      title: 'B.Sc. in Informatics',
      org: 'Juraj Dobrila University of Pula',
      details:
        'Built full-stack web apps (Vue + Node/Express pedigree database), computer vision tools, and desktop utilities.',
    },
  ],
  experience: [
    {
      period: '2023 – Present (Placeholder)',
      title: 'Independent Full-Stack & Game Developer',
      org: 'Personal & Client Projects',
      bullets: [
        'Architected Car-Thing, an expansive Unity 6 / C# open-world driving game with raycast suspension physics, graph-driven road loops, and police pursuit AI.',
        'Built and deployed bilingual static production websites (Vila Sanja Premantura, Matej’s Angels, ASMetal) with custom Python media/template pipelines.',
        'Created browser-native 3D studios, file workbenches, and educational systems simulators (DualSense Studio, Abra Tools, Strabrata, Meadow Peaks).',
      ],
    },
  ],
  skills: [
    {
      group: 'Systems & Languages',
      items: ['C# / .NET', 'Python', 'TypeScript / JS', 'Haskell', 'C', 'SQL & DynamoDB'],
    },
    {
      group: 'Graphics, Games & CV',
      items: ['Unity 6', 'Three.js / WebGL', 'OpenCV & NumPy', 'Custom Shaders', 'Canvas 2D'],
    },
    {
      group: 'Web & Infrastructure',
      items: ['React & Vue', 'Vite', 'FastAPI', 'Docker Compose', 'GitHub Actions / Pages'],
    },
  ],
};
