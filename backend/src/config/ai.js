const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
let useMock = true;

if (process.env.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    useMock = false;
    console.log('Gemini AI Client initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize Gemini AI Client, falling back to mock AI:', error.message);
  }
} else {
  console.log('No GEMINI_API_KEY environment variable found. Running in MOCK AI mode.');
}

// A smart mock AI generator that mimics Gemini responses for the frontend.
const getMockAIResponse = (prompt, systemInstruction = '') => {
  const normalized = prompt.toLowerCase();
  
  // 1. Resume Analyzer
  if (normalized.includes('resume') && (normalized.includes('score') || normalized.includes('ats') || normalized.includes('analyze'))) {
    return JSON.stringify({
      atsScore: Math.floor(Math.random() * 20) + 65, // 65 - 85
      missingKeywords: [
        'Docker',
        'TypeScript',
        'Redis',
        'Jest (Unit Testing)',
        'CI/CD Pipelines',
        'RESTful API Best Practices'
      ],
      strength: 'Strong foundational knowledge in Node.js, Express, and React. Excellent structured projects showing core database CRUD operations and UI responsiveness.',
      suggestions: '1. Rewrite bullet points using the X-Y-Z formula (Accomplished [X], as measured by [Y], by doing [Z]).\n2. Add containerization credentials and mention Docker in project deployment.\n3. Integrate TypeScript into your main projects to match current enterprise recruitment trends.'
    });
  }
  
  // 3. Career Roadmap Generator
  if (normalized.includes('roadmap') || normalized.includes('career path') || normalized.includes('target role')) {
    let role = 'Software Engineer';
    if (normalized.includes('frontend')) role = 'Frontend Developer';
    else if (normalized.includes('backend')) role = 'Backend Developer';
    else if (normalized.includes('full stack') || normalized.includes('fullstack')) role = 'Full Stack Developer';
    else if (normalized.includes('ai') || normalized.includes('machine learning')) role = 'AI Engineer';
    else if (normalized.includes('data scientist') || normalized.includes('data science')) role = 'Data Scientist';
    else if (normalized.includes('devops')) role = 'DevOps Engineer';
    else if (normalized.includes('security') || normalized.includes('cyber')) role = 'Cybersecurity Engineer';

    return JSON.stringify({
      role: role,
      topics: [
        {
          title: 'Foundations & Version Control',
          description: 'Learn Git, basic CLI commands, and network fundamentals.',
          order: 1,
          tasks: [
            { title: 'Learn Advanced Git Branching & Merging workflows' },
            { title: 'Understand HTTP status codes, verbs, and header payloads' },
            { title: 'Deploy a simple project using SSH or SFTP' }
          ]
        },
        {
          title: 'Advanced Core Programming & TypeScript',
          description: 'Master strict typing, asynchronous queues, and memory safety.',
          order: 2,
          tasks: [
            { title: 'Understand TypeScript interfaces, generics, and namespaces' },
            { title: 'Implement Promise queues and handle race conditions' },
            { title: 'Study memory leaks and garbage collection hooks in JavaScript' }
          ]
        },
        {
          title: 'Enterprise Architecture & Cloud Storage',
          description: 'Build scalable schemas, caching pipelines, and container structures.',
          order: 3,
          tasks: [
            { title: 'Design normalized SQL and document-based NoSQL schemas' },
            { title: 'Integrate Redis caching to avoid database bottlenecks' },
            { title: 'Build optimized multi-stage Dockerfiles' }
          ]
        },
        {
          title: 'CI/CD Pipelines & Orchestrated Deployments',
          description: 'Automate build runs, staging runs, and load balancing.',
          order: 4,
          tasks: [
            { title: 'Create YAML configuration for GitHub Actions tests' },
            { title: 'Configure Nginx as a reverse proxy with TLS certificates' },
            { title: 'Study basic Kubernetes Pods, Deployments, and Services' }
          ]
        }
      ]
    });
  }

  // 2. Skill Gap Analyzer
  if (normalized.includes('gap') || normalized.includes('compare') || normalized.includes('skills')) {
    return JSON.stringify({
      missingSkills: ['TypeScript', 'GraphQL', 'Next.js', 'Kubernetes', 'CI/CD (GitHub Actions)'],
      estimatedTime: '2 - 3 Months (10-15 hours/week)',
      learningRoadmap: 'Phase 1 (Weeks 1-3): Learn TypeScript fundamentals and build a React-TS app.\nPhase 2 (Weeks 4-6): Master Next.js App Router and server actions.\nPhase 3 (Weeks 7-9): Build GraphQL server endpoints and migrate database scripts.\nPhase 4 (Weeks 10-12): Implement basic Docker files and setup GitHub Actions workflow.'
    });
  }

  // 4. Mock Interview Question Response
  if (normalized.includes('interview') || normalized.includes('question') || normalized.includes('answer')) {
    return JSON.stringify({
      score: Math.floor(Math.random() * 3) + 7, // 7 - 9
      feedback: 'You explained the database normalization concepts clearly, particularly focusing on the elimination of redundancy in 3NF. However, you could have mentioned transaction boundaries or the performance trade-offs (joins overhead) of highly normalized databases.',
      confidenceScore: Math.floor(Math.random() * 20) + 75, // 75 - 95
      communicationScore: Math.floor(Math.random() * 15) + 80 // 80 - 95
    });
  }

  // 5. Cover Letter Generator
  if (normalized.includes('cover letter') || normalized.includes('company')) {
    return `Dear Hiring Manager,

I am writing to express my enthusiastic interest in the Software Engineer position. With a strong foundation in modern backend design (Node.js, Express) and frontend responsiveness (React, Tailwind CSS), combined with hands-on projects, I am confident that I can bring high value to your development team.

During my independent work, I engineered scalable API structures and optimized database pipelines using MongoDB. My projects emphasize clean architecture, security protocols, and fast loading speeds. The prospect of joining your innovative team matches perfectly with my goal to build high-performance, user-centric SaaS interfaces.

Thank you for your time and consideration. I look forward to discussing how my experience can contribute to your goals.

Sincerely,
DevPilot Applicant`;
  }

  // 6. LinkedIn Profile Optimizer
  if (normalized.includes('linkedin') || normalized.includes('headline') || normalized.includes('summary')) {
    return JSON.stringify({
      headline: 'Software Engineer | Full-Stack JavaScript Developer | Building Scalable AI-driven Web Applications',
      summary: 'Passionate Full Stack Developer with expert-level knowledge of React, Next.js, Node.js, and MongoDB. Enthusiastic about creating premium, glassmorphic interfaces, optimizing database structures, and integrating Generative AI APIs. Experienced in agile methodologies, unit testing, and Docker deployments.',
      suggestedKeywords: ['React', 'Next.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Cloud Computing', 'Git', 'TypeScript'],
      profileStrengthScore: 88
    });
  }

  // 7. GitHub Repository Analyzer
  if (normalized.includes('github') || normalized.includes('repository') || normalized.includes('contribution')) {
    return JSON.stringify({
      repositoriesCount: 12,
      languages: [
        { name: 'JavaScript', percentage: 55 },
        { name: 'HTML/CSS', percentage: 25 },
        { name: 'TypeScript', percentage: 15 },
        { name: 'Shell', percentage: 5 }
      ],
      contributionsCount: 342,
      analysis: 'Your GitHub repositories show active coding and strong structure. You make frequent small commits, which is a great industry practice. Your projects include thorough README files and modular structure.',
      projectRecommendations: [
        {
          title: 'Dockerized Microservices Boilerplate',
          description: 'Since you code heavily in JavaScript but lack deployment details, build a monorepo featuring Node.js services, containerized via Docker and orchestrated via Docker-Compose.'
        },
        {
          title: 'Serverless REST API in TypeScript',
          description: 'Leverage AWS Lambda or Vercel Serverless Functions with TypeScript to show understanding of serverless computing and static compilation.'
        }
      ]
    });
  }

  // 8. Default AI Coach / Advisor Chat
  return `As your DevPilot AI Career Coach, I'm here to help you succeed! Based on your query:
  
- Focus on building solid project portfolios to showcase coding standards.
- Spend 15 minutes daily reading industry newsletters like TLDR or Hacker News to stay ahead.
- Dedicate time to master one frontend framework (like React/Next.js) and one backend database system (like MongoDB or PostgreSQL).

Do you have any specific coding hurdles or job search blocks you'd like to dive into today?`;
};

// Generates content using active Gemini API or fallback
const generateAIResponse = async (prompt, systemInstruction = '') => {
  if (useMock) {
    // Artificial latency to feel like real network
    await new Promise((resolve) => setTimeout(resolve, 800));
    return getMockAIResponse(prompt, systemInstruction);
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: systemInstruction || 'You are DevPilot AI, a career-oriented developer assistant.'
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API execution failed, fallback to mock data:', error.message);
    return getMockAIResponse(prompt, systemInstruction);
  }
};

module.exports = {
  generateAIResponse,
  isMock: () => useMock
};
