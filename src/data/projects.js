/**
 * Projects Configuration
 * -----------------------------------------------------------------------------
 * Includes MERN To-Do List, PassHub Management, Travel Planner (TravelMate AI),
 * and School Management System (Smart School ERP) with real UI screenshots.
 */

export const projects = [
  {
    id: 'passhub-visitor-management',
    slug: 'passhub-visitor-management',
    title: 'PassHub Management',
    status: 'Completed',
    featured: true,
    category: 'Full-Stack Web Development',
    shortDescription:
      'A MERN stack visitor pass & access control platform featuring a Security Gate Terminal, QR verification gate, and live on-premises visitor roster.',
    fullDescription:
      'PassHub is a full-stack Visitor Pass & Access Control platform built with the MERN stack. It includes a Security Gate Terminal for issuing walk-in passes, a QR Scanner Gate Verification Terminal for pass ID validation, and a Live On-Premises Roster tracking active visitors and check-out actions.',
    technologies: ['React', 'Node.js', 'Express.js', 'MongoDB'],
    deployment: {
      frontend: 'Netlify',
      backend: '',
    },
    githubUrl: 'https://github.com/include001/passhub-visitor-management',
    liveUrl: 'https://venerable-centaur-318b8f.netlify.app',
    image: '/assets/projects/passhub-1.jpg',
    screenshots: [
      { url: '/assets/projects/passhub-2.png', publicId: null },
      { url: '/assets/projects/passhub-3.png', publicId: null },
    ],
    highlights: [
      'Security Gate Terminal for walk-in pass issuance and gate monitoring',
      'QR Scanner Gate Verification Terminal with pass ID lookup',
      'Live On-Premises Roster tracking active visitors and check-out actions',
    ],
  },
  {
    id: 'mern-todo-list',
    slug: 'mern-todo-list',
    title: 'MERN To-Do List',
    status: 'Completed',
    featured: true,
    category: 'Full-Stack Web Development',
    shortDescription:
      'A full-stack task management application built using the MERN stack with task creation, live search, and status filtering.',
    fullDescription:
      'A full-stack task management application ("Manage Your Todos") engineered with a React frontend and a Node.js + Express.js backend connected to MongoDB. Supports adding, editing, completing, deleting, searching, and filtering tasks across All Tasks, Completed, and Pending views.',
    technologies: ['React', 'Node.js', 'Express.js', 'MongoDB'],
    deployment: {
      frontend: 'Netlify',
      backend: 'Render',
    },
    githubUrl: 'https://github.com/include001/Todo-List-MERN',
    liveUrl: null,
    image: '/assets/projects/mern-todo-1.png',
    screenshots: [
      { url: '/assets/projects/mern-todo-2.png', publicId: null },
      { url: '/assets/projects/mern-todo-3.png', publicId: null },
    ],
    highlights: [
      'Full-stack MERN architecture with persistent MongoDB task records',
      'Real-time task search and status filter (All Tasks / Completed / Pending)',
      'Frontend configured for Netlify hosting with Render backend deployment',
    ],
  },
  {
    id: 'travel-planner',
    slug: 'travel-planner',
    title: 'Travel Planner (TravelMate AI)',
    status: 'In Development',
    featured: false,
    category: 'Web Application',
    shortDescription:
      'A budget-first travel planning web app designed to help users explore destinations and organize multi-city or single-destination itineraries.',
    fullDescription:
      'An active work-in-progress travel planning web application focused on budget-first trip structuring, destination exploration, and day-by-day route and expense breakdowns. Currently running in functional demo mode while live integrations remain under development.',
    technologies: [],
    deployment: null,
    githubUrl: null,
    liveUrl: null,
    image: '/assets/projects/travel-planner-1.jpg',
    screenshots: [
      { url: '/assets/projects/travel-planner-2.png', publicId: null },
      { url: '/assets/projects/travel-planner-3.jpg', publicId: null },
      { url: '/assets/projects/travel-planner-4.png', publicId: null },
    ],
    highlights: [
      'Budget-first trip planning form with single-destination and multi-city routes',
      'Interactive itinerary view showing transit legs and estimated expense splits',
      'Currently in active development (functional demo mode)',
    ],
  },
  {
    id: 'school-management-system',
    slug: 'school-management-system',
    title: 'School Management System (Smart School ERP)',
    status: 'In Development',
    featured: false,
    category: 'Web Application',
    shortDescription:
      'A multi-role school management portal featuring role-based sign-in, Teacher Academic Portal, and Student Dashboard.',
    fullDescription:
      'An active multi-school academic and administrative ERP web project featuring role-based sign-in (Super Admin, School Admin, Principal, Teacher, Student, Parent, Accountant), a Teacher Academic Portal for class schedules and assignments, and a Student Dashboard displaying attendance, CGPA, and exam results.',
    technologies: [],
    deployment: null,
    githubUrl: null,
    liveUrl: null,
    image: '/assets/projects/school-erp-1.jpg',
    screenshots: [
      { url: '/assets/projects/school-erp-2.jpg', publicId: null },
      { url: '/assets/projects/school-erp-3.jpg', publicId: null },
    ],
    highlights: [
      'Role-based login flow for Admin, Teacher, Student, Parent, and Accountant roles',
      'Teacher Academic Portal with class schedules, teaching periods, and action items',
      'Student Portal displaying attendance metrics, assignments, and exam results',
    ],
  },
];
