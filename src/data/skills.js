/**
 * Technical Skills Configuration
 * -----------------------------------------------------------------------------
 * IMPORTANT:
 * - Only technologies explicitly part of Raj Kumar Verma's current stack are listed.
 * - `proficiency` is set to `null` by default so no invented percentages appear.
 * - To display an animated progress indicator for a skill later, set `proficiency`
 *   to a number between 0 and 100 (e.g., `proficiency: 85`).
 */

export const skillCategories = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    subtitle: 'Responsive UI & interactive web interfaces',
    accent: 'blue',
    icon: 'Layout',
    skills: [
      { name: 'HTML5', tag: 'Semantic Markup', proficiency: null },
      { name: 'CSS3', tag: 'Modern Styling & Layout', proficiency: null },
      { name: 'JavaScript', tag: 'ES6+ & DOM', proficiency: null },
      { name: 'React', tag: 'Component Architecture', proficiency: null },
      { name: 'Tailwind CSS', tag: 'Utility-First Design', proficiency: null },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    subtitle: 'Server logic, REST APIs & persistence',
    accent: 'violet',
    icon: 'Server',
    skills: [
      { name: 'Node.js', tag: 'JavaScript Runtime', proficiency: null },
      { name: 'Express.js', tag: 'API & Middleware', proficiency: null },
      { name: 'MongoDB', tag: 'NoSQL Database', proficiency: null },
    ],
  },
  {
    id: 'programming',
    title: 'Programming Languages',
    subtitle: 'Core general-purpose & systems languages',
    accent: 'blue',
    icon: 'Code2',
    skills: [
      { name: 'Python', tag: 'Scripting & Analytics', proficiency: null },
      { name: 'C', tag: 'Structured Programming', proficiency: null },
      { name: 'C++', tag: 'OOP & Problem Solving', proficiency: null },
    ],
  },
  {
    id: 'cs',
    title: 'Computer Science',
    subtitle: 'Algorithmic efficiency & foundational logic',
    accent: 'violet',
    icon: 'Cpu',
    skills: [
      {
        name: 'Data Structures and Algorithms (DSA)',
        tag: 'Problem Solving & Complexity',
        proficiency: null,
      },
    ],
  },
  {
    id: 'analytics',
    title: 'Data Analytics',
    subtitle: 'Learning & developing specialization',
    accent: 'blue',
    icon: 'BarChart3',
    skills: [
      {
        name: 'Python (Data Analytics)',
        tag: 'Actively Exploring',
        proficiency: null,
      },
    ],
  },
];
