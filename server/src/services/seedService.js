import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Profile } from '../models/Profile.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Certificate } from '../models/Certificate.js';

export async function seedInitialAdmin() {
  const existingCount = await Admin.countDocuments();
  if (existingCount > 0) return;

  if (!env.adminPassword) {
    console.warn(
      '[seed] ADMIN_PASSWORD is empty; skipping initial admin creation. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.'
    );
    return;
  }

  const passwordHash = await bcrypt.hash(env.adminPassword, 12);
  await Admin.create({
    name: env.adminName,
    email: env.adminEmail,
    passwordHash,
    role: 'admin',
  });
}

export async function seedInitialPortfolioData() {
  await seedInitialAdmin();

  const profileExists = await Profile.findOne({ singletonKey: 'primary' });
  if (!profileExists) {
    await Profile.create({
      singletonKey: 'primary',
      name: 'Raj Kumar Verma',
      initials: 'RKV',
      title: 'Web Developer | Data Analytics Enthusiast',
      heroRole: 'Web Developer',
      heroSubtitle: 'Building Modern Web Experiences',
      heroIntro:
        'B.Tech IT student crafting responsive, full-stack web applications with React and the MERN stack while actively exploring Data Analytics with Python.',
      aboutMe:
        "I'm a B.Tech IT student passionate about building modern web applications and exploring data analytics. I enjoy solving problems, learning new technologies, and transforming ideas into functional digital experiences.",
      careerGoal:
        'Seeking Web Development internships and entry-level opportunities, while developing skills in Data Analytics.',
      email: 'raj360773@gmail.com',
      location: 'India',
      college: 'DDU Gorakhpur University',
      collegeUrl: 'https://ddugu.ac.in/',
      degree: 'B.Tech – Information Technology',
      academicYear: '',
      educationStatus: 'Currently Pursuing',
      github: 'https://github.com/include001',
      linkedin: 'https://www.linkedin.com/in/rajkumar-verma-b1769b341',
      instagram: 'https://www.instagram.com/4507rajkumar/',
      photoUrl: '/assets/images/profile-cutout.png',
      aboutPhotoUrl: '/assets/images/profile-cutout.png',
      resumeUrl: '/assets/resume/Raj_Kumar_Verma_Resume.pdf',
      resumeFileName: 'Raj_Kumar_Verma_Resume.pdf',
      isResumePlaceholder: true,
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
          subtitle:
            'HTML5, CSS3, JavaScript, React, Tailwind CSS, Node.js, Express.js, MongoDB',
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
    });
  }

  const skillsCount = await Skill.countDocuments();
  if (skillsCount === 0) {
    await Skill.insertMany([
      { name: 'HTML5', category: 'Frontend Development', icon: 'Layout', tag: 'Semantic Markup', displayOrder: 1, published: true },
      { name: 'CSS3', category: 'Frontend Development', icon: 'Layout', tag: 'Modern Styling & Layout', displayOrder: 2, published: true },
      { name: 'JavaScript', category: 'Frontend Development', icon: 'Code2', tag: 'ES6+ & DOM', displayOrder: 3, published: true },
      { name: 'React', category: 'Frontend Development', icon: 'Layout', tag: 'Component Architecture', displayOrder: 4, published: true },
      { name: 'Tailwind CSS', category: 'Frontend Development', icon: 'Layout', tag: 'Utility-First Design', displayOrder: 5, published: true },
      { name: 'Node.js', category: 'Backend Development', icon: 'Server', tag: 'JavaScript Runtime', displayOrder: 6, published: true },
      { name: 'Express.js', category: 'Backend Development', icon: 'Server', tag: 'API & Middleware', displayOrder: 7, published: true },
      { name: 'MongoDB', category: 'Backend Development', icon: 'Database', tag: 'NoSQL Database', displayOrder: 8, published: true },
      { name: 'Python', category: 'Programming Languages', icon: 'Code2', tag: 'Scripting & Analytics', displayOrder: 9, published: true },
      { name: 'C', category: 'Programming Languages', icon: 'Terminal', tag: 'Structured Programming', displayOrder: 10, published: true },
      { name: 'C++', category: 'Programming Languages', icon: 'Terminal', tag: 'OOP & Problem Solving', displayOrder: 11, published: true },
      { name: 'Data Structures and Algorithms (DSA)', category: 'Computer Science', icon: 'Cpu', tag: 'Problem Solving & Complexity', displayOrder: 12, published: true },
      { name: 'Python (Data Analytics)', category: 'Data Analytics', icon: 'BarChart3', tag: 'Actively Exploring', displayOrder: 13, published: true },
    ]);
  }

  const projectsCount = await Project.countDocuments();
  if (projectsCount === 0) {
    await Project.insertMany([
      {
        title: 'PassHub Management',
        slug: 'passhub-visitor-management',
        shortDescription:
          'A MERN stack visitor pass & access control platform featuring a Security Gate Terminal, QR verification gate, and live on-premises visitor roster.',
        fullDescription:
          'PassHub is a full-stack Visitor Pass & Access Control platform built with the MERN stack. It includes a Security Gate Terminal for issuing walk-in passes, a QR Scanner Gate Verification Terminal for pass ID validation, and a Live On-Premises Roster tracking active visitors and check-out actions.',
        thumbnailUrl: '/assets/projects/passhub-1.jpg',
        screenshots: [
          { url: '/assets/projects/passhub-2.png', publicId: null },
          { url: '/assets/projects/passhub-3.png', publicId: null },
        ],
        technologies: ['React', 'Node.js', 'Express.js', 'MongoDB'],
        githubUrl: 'https://github.com/include001/passhub-visitor-management',
        liveUrl: 'https://venerable-centaur-318b8f.netlify.app',
        category: 'Full-Stack Web Development',
        status: 'Completed',
        deployment: { frontend: 'Netlify', backend: '' },
        highlights: [
          'Security Gate Terminal for walk-in pass issuance and gate monitoring',
          'QR Scanner Gate Verification Terminal with pass ID lookup',
          'Live On-Premises Roster tracking active visitors and check-out actions',
        ],
        featured: true,
        published: true,
        displayOrder: 1,
      },
      {
        title: 'MERN To-Do List',
        slug: 'mern-todo-list',
        shortDescription:
          'A full-stack task management application built using the MERN stack with task creation, live search, and status filtering.',
        fullDescription:
          'A full-stack task management application ("Manage Your Todos") engineered with a React frontend and a Node.js + Express.js backend connected to MongoDB. Supports adding, editing, completing, deleting, searching, and filtering tasks across All Tasks, Completed, and Pending views.',
        thumbnailUrl: '/assets/projects/mern-todo-1.png',
        screenshots: [
          { url: '/assets/projects/mern-todo-2.png', publicId: null },
          { url: '/assets/projects/mern-todo-3.png', publicId: null },
        ],
        technologies: ['React', 'Node.js', 'Express.js', 'MongoDB'],
        githubUrl: 'https://github.com/include001/Todo-List-MERN',
        liveUrl: null,
        category: 'Full-Stack Web Development',
        status: 'Completed',
        deployment: { frontend: 'Netlify', backend: 'Render' },
        highlights: [
          'Full-stack MERN architecture with persistent MongoDB task records',
          'Real-time task search and status filter (All Tasks / Completed / Pending)',
          'Frontend configured for Netlify hosting with Render backend deployment',
        ],
        featured: true,
        published: true,
        displayOrder: 2,
      },
      {
        title: 'Travel Planner (TravelMate AI)',
        slug: 'travel-planner',
        shortDescription:
          'A budget-first travel planning web app designed to help users explore destinations and organize multi-city or single-destination itineraries.',
        fullDescription:
          'An active work-in-progress travel planning web application focused on budget-first trip structuring, destination exploration, and day-by-day route and expense breakdowns. Currently running in functional demo mode while live integrations remain under development.',
        thumbnailUrl: '/assets/projects/travel-planner-1.jpg',
        screenshots: [
          { url: '/assets/projects/travel-planner-2.png', publicId: null },
          { url: '/assets/projects/travel-planner-3.jpg', publicId: null },
          { url: '/assets/projects/travel-planner-4.png', publicId: null },
        ],
        technologies: [],
        githubUrl: null,
        liveUrl: null,
        category: 'Web Application',
        status: 'In Development',
        highlights: [
          'Budget-first trip planning form with single-destination and multi-city routes',
          'Interactive itinerary view showing transit legs and estimated expense splits',
          'Currently in active development (functional demo mode)',
        ],
        featured: false,
        published: true,
        displayOrder: 3,
      },
      {
        title: 'School Management System (Smart School ERP)',
        slug: 'school-management-system',
        shortDescription:
          'A multi-role school management portal featuring role-based sign-in, Teacher Academic Portal, and Student Dashboard.',
        fullDescription:
          'An active multi-school academic and administrative ERP web project featuring role-based sign-in (Super Admin, School Admin, Principal, Teacher, Student, Parent, Accountant), a Teacher Academic Portal for class schedules and assignments, and a Student Dashboard displaying attendance, CGPA, and exam results.',
        thumbnailUrl: '/assets/projects/school-erp-1.jpg',
        screenshots: [
          { url: '/assets/projects/school-erp-2.jpg', publicId: null },
          { url: '/assets/projects/school-erp-3.jpg', publicId: null },
        ],
        technologies: [],
        githubUrl: null,
        liveUrl: null,
        category: 'Web Application',
        status: 'In Development',
        highlights: [
          'Role-based login flow for Admin, Teacher, Student, Parent, and Accountant roles',
          'Teacher Academic Portal with class schedules, teaching periods, and action items',
          'Student Portal displaying attendance metrics, assignments, and exam results',
        ],
        featured: false,
        published: true,
        displayOrder: 4,
      },
    ]);
  }

  const certsCount = await Certificate.countDocuments();
  if (certsCount === 0) {
    await Certificate.insertMany([
      {
        title: 'Google Cloud Gen AI Academy APAC 2026 – Cohort 3',
        issuer: 'Google Cloud & Hack2skill',
        date: '03/09/2026',
        category: 'Generative AI & Cloud',
        certificateId: '2026H2S09GCGENAIAPACC3-P00846',
        credentialUrl: null,
        imageUrl: '/assets/certificates/google-cloud-gen-ai-academy.png',
        pdfUrl: '/assets/certificates/google-cloud-gen-ai-academy.pdf',
        description:
          'Certificate of Completion for hands-on learning focused on accelerating AI with Cloud Run — building, deploying, and orchestrating intelligent agents on Google Cloud.',
        published: true,
        displayOrder: 1,
      },
      {
        title: 'Samsung Innovation Campus — Artificial Intelligence',
        issuer: 'Samsung (ESSCI)',
        date: '16/07/2025 – 02/10/2025',
        category: 'Artificial Intelligence',
        certificateId: 'SIC07902',
        credentialUrl: null,
        imageUrl: '/assets/certificates/samsung-innovation-campus-ai.png',
        pdfUrl: '/assets/certificates/samsung-innovation-campus-ai.pdf',
        description:
          'Certificate of Completion awarded for successfully completing the Artificial Intelligence course of Samsung Innovation Campus.',
        published: true,
        displayOrder: 2,
      },
      {
        title: 'GenAI / Agentic AI and ML Applications for Engineers',
        issuer: 'Futurense Technologies (IIT Roorkee PG Program Webinar)',
        date: '14 March 2026',
        category: 'GenAI & Machine Learning',
        certificateId: null,
        imageUrl: '/assets/certificates/futurense-genai-webinar.png',
        pdfUrl: '/assets/certificates/futurense-genai-webinar.pdf',
        description:
          'Certificate of Participation for attending the webinar on IIT Roorkee – PG Certificate Program in GenAI/Agentic AI and ML Applications for Engineers.',
        published: true,
        displayOrder: 3,
      },
    ]);
  }
}
