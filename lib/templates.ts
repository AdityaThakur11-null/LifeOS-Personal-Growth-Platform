export interface Track {
  id: string;
  name: string;
  stages: { title: string; description: string; items: string[] }[];
  skills: { name: string; category: string; target: number }[];
}

export const TRACKS: Track[] = [
  {
    id: "software",
    name: "Software Engineer",
    stages: [
      { title: "Foundation", description: "HTML, CSS, JavaScript and Git.", items: ["Build 3 static pages", "Learn JavaScript fundamentals", "Use Git and GitHub daily", "Understand the command line"] },
      { title: "Frontend", description: "React, components and routing.", items: ["Build a component library", "Learn state management", "Add routing to an app", "Ship one frontend project"] },
      { title: "Backend", description: "APIs, databases and auth.", items: ["Build a REST API", "Model data in SQL", "Add authentication", "Deploy a full-stack app"] },
      { title: "DSA and core CS", description: "Algorithms and problem solving.", items: ["Solve 50 array and string problems", "Learn trees and graphs", "Practice dynamic programming", "Review complexity analysis"] },
      { title: "Portfolio projects", description: "Portfolio-level projects that prove your skills.", items: ["Ship a real product with users", "Write a case study", "Contribute to open source"] },
      { title: "Career launch", description: "Resume, interviews and applications.", items: ["Polish resume and profile", "Do 5 mock interviews", "Apply to 20 roles"] },
    ],
    skills: [
      { name: "JavaScript", category: "Engineering", target: 85 },
      { name: "React", category: "Engineering", target: 80 },
      { name: "Git & GitHub", category: "Tools", target: 80 },
      { name: "Data structures", category: "Computer science", target: 75 },
      { name: "SQL", category: "Data", target: 70 },
      { name: "System design", category: "Computer science", target: 60 },
    ],
  },
  {
    id: "data",
    name: "Data Scientist",
    stages: [
      { title: "Math and Python", description: "Statistics, linear algebra and Python.", items: ["Learn Python and NumPy", "Review probability and statistics", "Learn pandas", "Practice SQL queries"] },
      { title: "Analysis", description: "Cleaning, exploring and visualizing data.", items: ["Clean a messy dataset", "Build 3 visualizations", "Write an analysis report"] },
      { title: "Machine learning", description: "Classical models and evaluation.", items: ["Train a regression model", "Train a classifier", "Learn cross-validation", "Tune hyperparameters"] },
      { title: "Deep learning", description: "Neural networks and modern tooling.", items: ["Build a neural net from scratch", "Fine-tune a pretrained model", "Learn an ML framework"] },
      { title: "Production", description: "Ship models people can use.", items: ["Deploy a model behind an API", "Track experiments", "Publish a project write-up"] },
    ],
    skills: [
      { name: "Python", category: "Engineering", target: 85 },
      { name: "Statistics", category: "Math", target: 80 },
      { name: "SQL", category: "Data", target: 80 },
      { name: "Machine learning", category: "ML", target: 75 },
      { name: "Data visualization", category: "Data", target: 70 },
    ],
  },
  {
    id: "design",
    name: "Product Designer",
    stages: [
      { title: "Design fundamentals", description: "Layout, color, type and hierarchy.", items: ["Study layout and spacing", "Learn color and contrast", "Learn typography", "Redesign 3 existing screens"] },
      { title: "Tools and systems", description: "Figma and design systems.", items: ["Master auto layout", "Build a small design system", "Prototype an interaction"] },
      { title: "Research and UX", description: "Understand users before designing.", items: ["Run 5 user interviews", "Map a user journey", "Test a prototype"] },
      { title: "Case studies", description: "Show your thinking.", items: ["Write 2 case studies", "Publish a portfolio site", "Get portfolio feedback"] },
      { title: "Job search", description: "Interviews and offers.", items: ["Practice a portfolio presentation", "Apply to 20 roles"] },
    ],
    skills: [
      { name: "Visual design", category: "Design", target: 85 },
      { name: "Figma", category: "Tools", target: 85 },
      { name: "User research", category: "UX", target: 70 },
      { name: "Prototyping", category: "UX", target: 75 },
      { name: "Design systems", category: "Design", target: 70 },
    ],
  },
  {
    id: "product",
    name: "Product Manager",
    stages: [
      { title: "Product basics", description: "How products are discovered and built.", items: ["Read two product books", "Learn user story writing", "Learn prioritization frameworks"] },
      { title: "Data and metrics", description: "Measure what matters.", items: ["Learn SQL basics", "Define a metrics tree", "Analyze a funnel"] },
      { title: "Hands-on experience", description: "Work on a real product.", items: ["Write a PRD", "Run a small experiment", "Ship a feature end to end"] },
      { title: "Leadership", description: "Influence without authority.", items: ["Lead a cross-team project", "Present to stakeholders", "Write a product strategy memo"] },
      { title: "Job search", description: "Interviews and offers.", items: ["Practice product sense questions", "Practice execution questions", "Apply to 20 roles"] },
    ],
    skills: [
      { name: "Product strategy", category: "Product", target: 80 },
      { name: "Data analysis", category: "Data", target: 75 },
      { name: "Communication", category: "Leadership", target: 85 },
      { name: "User research", category: "UX", target: 70 },
      { name: "Prioritization", category: "Product", target: 80 },
    ],
  },
  {
    id: "founder",
    name: "Founder",
    stages: [
      { title: "Find a problem", description: "Talk to people with a painful problem.", items: ["Interview 10 potential users", "Write the problem in one sentence", "Size the opportunity"] },
      { title: "Build an MVP", description: "Smallest thing that tests the idea.", items: ["Define MVP scope", "Build and launch it", "Get 10 real users"] },
      { title: "Find traction", description: "Learn what makes people stay.", items: ["Track weekly retention", "Run 3 growth experiments", "Earn the first revenue"] },
      { title: "Scale the basics", description: "Repeatable sales and operations.", items: ["Document the sales process", "Hire or contract the first helper", "Set quarterly goals"] },
    ],
    skills: [
      { name: "Customer discovery", category: "Business", target: 80 },
      { name: "Sales", category: "Business", target: 75 },
      { name: "Product building", category: "Product", target: 75 },
      { name: "Finance basics", category: "Business", target: 65 },
      { name: "Storytelling", category: "Communication", target: 75 },
    ],
  },
];

export const getTrack = (id: string) => TRACKS.find((t) => t.id === id) ?? TRACKS[0];
