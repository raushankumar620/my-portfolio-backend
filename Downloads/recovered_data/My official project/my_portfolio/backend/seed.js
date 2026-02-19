const mongoose = require('mongoose');
require('dotenv').config();

const Project = require('./models/Project');
const Skill = require('./models/Skill');

// Initial Projects Data
const projectsData = [
  {
    title: "Face Recognition System",
    image: "/uploads/projects/faceimg.gif",
    techStack: ["Python", "CNN", "Flask", "OpenCV", "MySQL", "React", "Tailwind", "TypeScript"],
    description: "A real-time face recognition system that detects and marks attendance with integrated emotion detection.",
    liveLink: "https://FaceSenseAI.web.app/",
    privateRepo: "https://github.com/your-private-repo",
    category: "AI/ML",
    order: 1
  },
  {
    title: "Exoplanet Detection AI",
    image: "/uploads/projects/earth.gif",
    techStack: ["Python", "flask", "ML", "SQL", "React", "Tailwind CSS", "TypeScript"],
    description: "A World Away – NASA Exoplanet Discovery Project using AI to detect and visualize exoplanets from NASA mission data with 93% accuracy.",
    liveLink: "https://k12reviser.web.app/",
    privateRepo: "https://github.com/your-private-stock",
    category: "AI/ML",
    order: 2
  },
  {
    title: "K12 Revision System",
    image: "/uploads/projects/k12.gif",
    techStack: ["Python", "flask", "NLP", "SQL", "React", "Tailwind CSS", "TypeScript"],
    description: "An AI-powered dashboard that predicts stock prices using LSTM and visualizes trends with real-time data.",
    liveLink: "https://k12reviser.web.app/",
    privateRepo: "https://github.com/your-private-stock",
    category: "AI/ML",
    order: 3
  },
  {
    title: "ID Verification System",
    image: "/uploads/projects/id.gif",
    techStack: ["React", "Tailwind CSS", "TypeScript", "Node.js", "Express", "MongoDB", "JWT"],
    description: "Developed an ID Verification system to instantly validate employee credentials and employment history, ensuring secure and reliable verification for HR teams and organizations.",
    liveLink: "https://find-your-id.web.app/",
    privateRepo: "https://github.com/your-private-stock",
    category: "Web",
    order: 4
  },
  {
    title: "Stock Price Prediction",
    image: "/uploads/projects/stock.gif",
    techStack: ["Python", "LSTM", "TensorFlow", "DSA", "yfinance", "Scikit-learn"],
    description: "An AI-powered dashboard that predicts stock prices using LSTM and visualizes trends with real-time data.",
    liveLink: "#",
    privateRepo: "https://github.com/raushankumar620/Stock-Price-predction-using-time-series-data.git",
    category: "AI/ML",
    order: 5
  },
  {
    title: "AI Mental Health Analyzer",
    image: "/uploads/projects/MentalImg.gif",
    techStack: ["Python", "NLP", "Flask", "HTML", "CSS", "JS", "OpenAI", "HF Transformers", "SQLite"],
    description: "A Flask-based AI chatbot with GPT-3.5 integration, voice input/output, sentiment analysis, and weather info. Plays music based on user mood and stores chats in SQLite.",
    liveLink: "#",
    privateRepo: "https://github.com/raushankumar620/AI-Mental-Health-Analyzer-.git",
    category: "AI/ML",
    order: 6
  },
  {
    title: "AI Customer Segmentation",
    image: "/uploads/projects/cs.gif",
    techStack: ["HTML", "CSS", "JavaScript", "Python", "Flask", "ML", "Pandas", "Scikit-learn"],
    description: "A modern and responsive consulting company website built using HTML and Javascript. Designed to showcase services, client benefits, and contact options for potential clients.",
    liveLink: "https://raushankumar620.github.io/AgileEdtechSolutions/",
    privateRepo: "https://github.com/your-private-repo",
    category: "AI/ML",
    order: 7
  },
  {
    title: "NextcoreAI Website",
    image: "/uploads/projects/nextcore.png",
    techStack: ["vite", "React", "TypeScript", "Tailwind CSS", "Firebase"],
    description: "A modern and responsive consulting company website built using React and TypeScript. Designed to showcase services, client benefits, and contact options for potential clients.",
    liveLink: "https://nextcoreai.in",
    privateRepo: "https://github.com/your-private-repo",
    category: "Web",
    order: 8
  },
  {
    title: "Code Comment Generator",
    image: "/uploads/projects/codecoment.png",
    techStack: ["NLP", "Python", "Flask", "HTML", "CSS", "JS", "T5 Transformer"],
    description: "The Code Comment Generator is an AI-powered tool that automatically adds meaningful comments to Python code. It uses NLP techniques with T5 Transformer models.",
    liveLink: "#",
    privateRepo: "https://github.com/raushankumar620/code-comment-generator.git",
    category: "Tools",
    order: 9
  }
];

// Initial Skills Data
const skillsData = [
  {
    category: "Frontend Development",
    skills: [
      { name: "React.js", icon: "FaReact", percentage: 90 },
      { name: "TypeScript", icon: "SiTypescript", percentage: 85 },
      { name: "Tailwind CSS", icon: "SiTailwindcss", percentage: 80 },
      { name: "HTML", icon: "FaHtml5", percentage: 95 },
      { name: "CSS", icon: "FaCss3Alt", percentage: 90 }
    ],
    order: 1
  },
  {
    category: "Backend Development",
    skills: [
      { name: "FastAPI", icon: "SiFastapi", percentage: 80 },
      { name: "Flask", icon: "SiFlask", percentage: 75 },
      { name: "Node.js", icon: "FaNodeJs", percentage: 70 },
      { name: "PHP", icon: "SiPhp", percentage: 60 },
      { name: "REST APIs", icon: "FaTools", percentage: 85 }
    ],
    order: 2
  },
  {
    category: "Database & Cloud",
    skills: [
      { name: "MySQL", icon: "FaDatabase", percentage: 80 },
      { name: "PostgreSQL", icon: "SiPostgresql", percentage: 70 },
      { name: "MongoDB", icon: "SiMongodb", percentage: 75 },
      { name: "AWS", icon: "SiAmazon", percentage: 65 }
    ],
    order: 3
  },
  {
    category: "Programming & Tools",
    skills: [
      { name: "Python", icon: "FaPython", percentage: 90 },
      { name: "Git & GitHub", icon: "FaGitAlt", percentage: 85 },
      { name: "Linux", icon: "FaLinux", percentage: 80 },
      { name: "SMTP, Postman", icon: "FaTools", percentage: 70 }
    ],
    order: 4
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Project.deleteMany({});
    await Skill.deleteMany({});
    console.log('Cleared existing data');

    // Insert projects
    await Project.insertMany(projectsData);
    console.log('Projects seeded successfully');

    // Insert skills
    await Skill.insertMany(skillsData);
    console.log('Skills seeded successfully');

    console.log('Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
