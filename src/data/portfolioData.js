export const personalInfo = {
  name: "Vishal Yadav",
  logoText: "Vishal.dev",
  title: "MERN Stack Developer",
  headline: "Hi, I'm Vishal Yadav",
  shortBio: "Full-stack developer in Noida building websites, web applications, and APIs for clients. Also open to Junior MERN Stack and Node.js roles.",
  availability: { status: "open", label: "Available for freelance projects and developer roles", badgeColor: "emerald" },
  location: "Noida, Uttar Pradesh",
  phone: "+91 979 240 3759",
  email: "vishl0452@gmail.com",
  socialLinks: {
    github: "https://github.com/student-vishalyadav",
    linkedin: "https://www.linkedin.com/in/vishal-yadav-bb1797253",
    email: "mailto:vishl0452@gmail.com",
  },
  resumeUrl: "/Vishal-Yadav-Resume.pdf",
};

export const aboutContent = {
  paragraphs: [
    "I am a MERN Stack Developer based in Noida with six months of professional experience at Isynbus Technologies Private Limited. I have built and maintained applications using React.js, Next.js, Node.js, and Express.js.",
    "My freelance projects include Balaji Computer, a training institute website and portal, and a recipe application. I also build REST APIs, authentication flows, and SQL and NoSQL database integrations.",
    "I completed a Bachelor of Computer Applications in 2025 and continue practicing data structures and algorithms with Java.",
  ],
  highlights: [
    { title: "Full-Stack Development", desc: "React and Next.js interfaces backed by Node.js and Express.js." },
    { title: "API Development", desc: "REST APIs, JWT authentication, protected routes, and error handling." },
    { title: "Database Integration", desc: "MongoDB, MySQL, MariaDB, and Sequelize ORM." },
    { title: "E-commerce Work", desc: "Product configuration, custom pricing, checkout, and order workflows." },
  ],
};

export const educationData = [
  { degree: "Bachelor of Computer Applications (BCA)", institution: "Maharana Pratap College of Professional Studies, Kanpur", period: "2022 – 2025" },
];

export const certificationsData = [
  { name: "Full Stack Web Development Training", issuer: "Ducat", date: "April 2026" },
  { name: "The Complete Web Development Bootcamp", issuer: "Udemy (Dr. Angela Yu)", date: "March 2025" },
];

export const achievementsData = [
  "Built and deployed multiple full-stack applications using the MERN stack.",
  "Developed a strong understanding of REST APIs, authentication, and backend development.",
  "Practices data structures and algorithms using Java.",
];

const makeSkills = (category, names, tag) =>
  names.map((name, order) => ({ id: `${category}-${order}`, name, tag, order }));

export const skillCategories = [
  { id: "frontend", title: "Frontend", description: "Responsive user interfaces and application state.", skills: makeSkills("frontend", ["HTML", "CSS", "React.js", "Next.js", "Tailwind CSS", "Bootstrap"], "Frontend") },
  { id: "backend", title: "Backend", description: "APIs and application logic.", skills: makeSkills("backend", ["Node.js", "Express.js", "REST APIs", "JWT", "MVC", "Authentication", "CRUD Operations", "Error Handling"], "Backend") },
  { id: "databases", title: "Databases", description: "SQL and NoSQL data integration.", skills: makeSkills("databases", ["MongoDB", "MySQL", "MariaDB", "Sequelize ORM"], "Database") },
  { id: "tools", title: "Tools & Concepts", description: "Development workflow and application integration.", skills: makeSkills("tools", ["Git", "GitHub", "Postman", "Cloudinary", "VS Code", "API Integration", "State Management", "Responsive UI", "Java (DSA practice)"], "Tool / Concept") },
];

export const experienceData = [{
  role: "MERN Stack Developer",
  company: "Isynbus Technologies Private Limited",
  period: "May 2026 – October 2026",
  location: "Noida, Uttar Pradesh",
  type: "Full time",
  description: "Developed and maintained full-stack web applications using React.js, Next.js, Node.js, and Express.js.",
  responsibilities: [
    "Built and integrated REST APIs with MySQL and MariaDB using Sequelize ORM.",
    "Implemented dynamic product configurations, backend business logic, and database-driven features.",
    "Contributed to customized product pricing, order management, and checkout workflows.",
    "Debugged frontend and backend issues to improve functionality and user experience.",
  ],
  technologies: ["React.js", "Next.js", "Node.js", "Express.js", "MySQL", "MariaDB", "Sequelize ORM"],
}];

export const projectsData = [
  {
    id: "fast-printers", slug: "fast-printers", title: "Fast Printers", subtitle: "Web-to-print e-commerce platform", contextLabel: "Company project",
    category: "Full Stack", order: 1, role: "MERN Stack Developer at Isynbus Technologies",
    description: "Company project: a web-to-print e-commerce platform with dynamic product configuration, customized pricing, and order management.",
    summary: "Worked on REST APIs, MariaDB operations, rule-based pricing, quantity discounts, checkout workflows, payment integration, and admin features.",
    problemStatement: "Print orders need configurable products, accurate pricing, and a workable checkout flow.",
    problem: "Custom print orders require product options and pricing rules to be handled consistently.",
    solution: "Contributed backend business logic, REST APIs, database operations, pricing rules, and checkout functionality.",
    targetAudience: "Customers placing custom printing orders.",
    goals: ["Support configurable printing products.", "Calculate custom prices and quantity discounts.", "Manage orders and checkout workflows."],
    responsibilities: ["Built REST APIs and database operations with Node.js, Express.js, Sequelize ORM, and MariaDB.", "Implemented rule-based pricing, quantity discounts, and custom product pricing.", "Worked on payment integration, checkout workflows, admin functionality, and debugging."],
    features: ["Dynamic product configuration", "Rule-based pricing and quantity discounts", "Order management and checkout", "Admin functionality"],
    technicalDetails: "The project used Node.js, Express.js, Sequelize ORM, and MariaDB for API and database work.",
    techStack: ["Node.js", "Express.js", "Sequelize ORM", "MariaDB"],
    githubUrl: null, repositoryUrl: null, liveDemoUrl: "https://fastprinter.codesmile.in/", featured: true, images: [],
  },
  {
    id: "balaji-computer", slug: "balaji-computer", title: "Balaji Computer", subtitle: "Computer training website and portal", contextLabel: "Freelance project",
    category: "Full Stack", order: 2, role: "Freelance full-stack developer",
    description: "A website and portal for a computer training institute, combining course discovery with enrollment and management workflows.",
    summary: "Built a React and Node.js application with course listings, enrollment flows, role-based dashboards, and tools for managing institute operations.",
    problemStatement: "A training institute needs a clear way to present its courses and manage the steps that follow a student's interest in enrolling.",
    responsibilities: ["Built responsive course browsing and enrollment interfaces.", "Developed student, faculty, and admin routes and dashboard workflows.", "Connected the frontend to Express APIs and MongoDB for course and enrollment data."],
    features: ["Course browsing and filtering", "Enrollment flow", "Role-based student, faculty, and admin dashboards", "Institute management modules"],
    technicalDetails: "The repository contains a React frontend and an Express backend with MongoDB models and routes for courses, enrollments, and institute management.",
    techStack: ["React.js", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
    githubUrl: "https://github.com/student-vishalyadav/Balaji_Computer", repositoryUrl: "https://github.com/student-vishalyadav/Balaji_Computer", liveDemoUrl: "https://balaji-computer-drab.vercel.app", featured: true, images: [],
  },
  {
    id: "recipe-application", slug: "recipe-application", title: "Recipe Application", subtitle: "Recipe management web app", contextLabel: "Freelance project",
    category: "Full Stack", order: 3, role: "Freelance full-stack developer",
    description: "A MERN application for browsing and managing recipes, with account sign-up and sign-in.",
    summary: "Built recipe create, read, update, and delete flows backed by Express APIs and MongoDB, alongside JWT-based user authentication.",
    problemStatement: "People need a straightforward place to keep and manage recipes with their ingredients and instructions.",
    responsibilities: ["Built recipe pages and forms in React.", "Implemented REST endpoints for creating, reading, editing, and deleting recipes.", "Added user registration and login with hashed passwords and JWT authentication."],
    features: ["Recipe browsing and detail views", "Recipe creation and editing", "Recipe deletion", "Account registration and sign-in"],
    technicalDetails: "The repository includes a React frontend, Express routes and controllers, MongoDB models for recipes and users, bcrypt password hashing, and JWT token generation.",
    techStack: ["React.js", "Node.js", "Express.js", "MongoDB", "JWT"],
    githubUrl: "https://github.com/student-vishalyadav/Recipe-Application", repositoryUrl: "https://github.com/student-vishalyadav/Recipe-Application", liveDemoUrl: null, featured: true, images: [],
  },
  {
    id: "rebook", slug: "rebook", title: "Rebook", subtitle: "Second-hand academic book marketplace", contextLabel: "Personal project",
    category: "Full Stack", order: 4, role: "Personal project",
    description: "A self-developed marketplace for second-hand academic books with listings, filters, pagination, and responsive pages.",
    summary: "Built secure JWT authentication, protected routes, role-based access control, REST APIs, and MongoDB integration using React.js and Tailwind CSS on the frontend.",
    problemStatement: "Students need a way to list and discover second-hand academic books.",
    problem: "Finding and browsing used academic books benefits from searchable listings and clear categories.",
    solution: "Built a responsive marketplace with category filtering, pagination, authentication, and a REST API.",
    targetAudience: "Students buying or selling second-hand academic books.",
    goals: ["Publish and browse book listings.", "Filter listings by category and paginate results.", "Protect user routes with JWT and role-based access control."],
    responsibilities: ["Built JWT authentication, protected routes, and role-based access control.", "Created book listings, category filters, pagination, and responsive React.js pages.", "Developed REST APIs and integrated MongoDB."],
    features: ["Book listings with category filters", "Pagination", "JWT authentication and protected routes", "Role-based access control", "Responsive UI"],
    technicalDetails: "The project uses React.js, Tailwind CSS, REST APIs, JWT, and MongoDB.",
    techStack: ["React.js", "Tailwind CSS", "MongoDB", "JWT", "REST APIs"],
    githubUrl: "https://github.com/student-vishalyadav/ReBook", repositoryUrl: "https://github.com/student-vishalyadav/ReBook", liveDemoUrl: null, featured: true, images: [],
  },
];

export const additionalProjects = [
  {
    title: "Social Media Backend API",
    description: "Node.js and Express API with JWT authentication, posts, likes, comments, rate limiting, and security middleware.",
    stack: "Node.js / Express.js / MongoDB",
    repositoryUrl: "https://github.com/student-vishalyadav/Social-Media-Backend-API",
  },
  {
    title: "Delta Project",
    description: "An Airbnb-style listings application with image uploads and server-rendered pages.",
    stack: "Node.js / Express.js / MongoDB / EJS",
    repositoryUrl: "https://github.com/student-vishalyadav/Delta-project",
  },
];

export const servicesData = [
  { id: "business-sites", title: "Business websites", description: "Responsive websites that explain your services, organize content clearly, and make it easy for people to get in touch.", deliverables: ["Responsive pages", "Service or course listings", "Contact and inquiry flows"], icon: "Layout" },
  { id: "web-apps", title: "Custom web applications", description: "Practical workflows for your team or customers, from account access and forms to dashboards and data management.", deliverables: ["React interfaces", "Authentication", "Dashboards and CRUD workflows"], icon: "Layers" },
  { id: "backend-apis", title: "Backend and APIs", description: "Node.js and Express APIs connected to the data and business rules your application needs.", deliverables: ["REST APIs", "MongoDB or SQL integration", "Authentication and error handling"], icon: "Server" },
  { id: "commerce", title: "Commerce features", description: "Product options, pricing logic, checkout, and order workflows informed by my work on Fast Printers.", deliverables: ["Product configuration", "Custom pricing", "Checkout and order flows"], icon: "Cpu" },
];
