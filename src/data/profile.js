/**
 * Personal Profile & Portfolio Configuration
 * -----------------------------------------------------------------------------
 * Edit this file to update personal information, photo path, resume path,
 * learning journey timeline, or optional contact form backend endpoint.
 */

export const profile = {
  name: 'Raj Kumar Verma',
  initials: 'RKV',
  title: 'Web Developer | Data Analytics Enthusiast',
  heroRole: 'Web Developer',
  heroSubtitle: 'Building Modern Web Experiences',
  heroIntro:
    'B.Tech IT student crafting responsive, full-stack web applications with React and the MERN stack while actively exploring Data Analytics with Python.',
  location: 'India',
  email: 'raj360773@gmail.com',
  github: 'https://github.com/include001',
  linkedin: 'https://www.linkedin.com/in/rajkumar-verma-b1769b341',
  instagram: 'https://www.instagram.com/4507rajkumar/',

  /**
   * Profile Photo Configuration:
   * Drop your photo at `public/assets/images/profile.jpg` (or update `photoUrl`).
   * If `photoUrl` is missing or fails to load, the UI automatically falls back
   * to `photoFallback` without showing a broken image.
   */
  photoUrl: '/assets/images/profile-cutout.png',
  aboutPhotoUrl: '/assets/images/profile-cutout.png',
  photoFallback: '/assets/images/profile-placeholder.svg',
  photoAlt: 'Raj Kumar Verma — Web Developer & Data Analytics Enthusiast',

  /**
   * Resume Configuration:
   * Replace `public/assets/resume/Raj_Kumar_Verma_Resume.pdf` with your actual
   * PDF resume to update the download link without touching application code.
   */
  resumeUrl: '/assets/resume/Raj_Kumar_Verma_Resume.pdf',
  resumeFileName: 'Raj_Kumar_Verma_Resume.pdf',
  isResumePlaceholder: true,

  education: {
    degree: 'B.Tech – Information Technology',
    institution: 'DDU Gorakhpur University',
    institutionUrl: 'https://ddugu.ac.in/',
    location: 'Gorakhpur, India',
    status: 'Currently Pursuing',
  },

  aboutMe:
    "I'm a B.Tech IT student passionate about building modern web applications and exploring data analytics. I enjoy solving problems, learning new technologies, and transforming ideas into functional digital experiences.",

  careerGoal:
    'Seeking Web Development internships and entry-level opportunities, while developing skills in Data Analytics.',

  developmentApproach: [
    {
      title: 'Clean, Modular Architecture',
      description:
        'Writing readable, reusable components and structured backend APIs that remain easy to maintain and scale.',
    },
    {
      title: 'Problem-Solving Foundation',
      description:
        'Strengthening core computer science fundamentals in C, C++, Python, and Data Structures & Algorithms.',
    },
    {
      title: 'Continuous Data Exploration',
      description:
        'Pairing practical full-stack web engineering with a growing curiosity for Python-driven data analysis.',
    },
  ],

  /**
   * Learning Journey Timeline (strictly factual, no invented work history)
   */
  learningJourney: [
    {
      phase: 'Foundation',
      title: 'Programming & Computer Science Core',
      subtitle: 'C, C++, Python & Data Structures & Algorithms',
      description:
        'Built strong problem-solving habits through core programming languages, algorithmic thinking, and structured logic.',
      accent: 'blue',
    },
    {
      phase: 'Academic Track',
      title: 'B.Tech in Information Technology',
      subtitle: 'DDU Gorakhpur University',
      description:
        'Pursuing undergraduate engineering studies in Information Technology with a focus on software engineering principles.',
      accent: 'violet',
    },
    {
      phase: 'Primary Focus',
      title: 'Modern Frontend & MERN Stack Development',
      subtitle: 'HTML5, CSS3, JavaScript, React, Tailwind CSS, Node.js, Express.js, MongoDB',
      description:
        'Designing responsive interfaces and building full-stack web applications backed by REST APIs and NoSQL databases.',
      accent: 'blue',
    },
    {
      phase: 'Active Exploration',
      title: 'Exploring Data Analytics with Python',
      subtitle: 'Python-focused learning & upcoming analytical projects',
      description:
        'Expanding into data exploration and analytical workflows using Python while seeking Web Development internships.',
      accent: 'violet',
    },
  ],

  /**
   * Optional Contact Form Endpoint (e.g. Formspree, Web3Forms, or custom API):
   * Leave as '' until configured. When empty, the contact form clearly informs
   * visitors that backend submission is not yet wired and offers direct mailto / copy.
   */
  contactFormEndpoint: '',
};
