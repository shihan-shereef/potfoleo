// Site configuration
// Abdul Shihan Portfolio - BCA Student | Data Science & AI

export interface SiteConfig {
  language: string;
  title: string;
  description: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface HeroConfig {
  brandLeft: string;
  brandRight: string;
  tagline: string;
  badge: string;
  since: string;
  email: string;
  heroImage: string;
  heroImageAlt: string;
  scrollText: string;
  copyrightText: string;
  navLinks: NavLink[];
  socialLinks: SocialLink[];
  characterImages: string[];
}

export interface GalleryImage {
  src: string;
  alt: string;
  label: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface AboutConfig {
  label: string;
  headline: string;
  description: string;
  bottomText: string;
  galleryImages: GalleryImage[];
  stats: StatItem[];
}

export interface Exhibition {
  id: number;
  title: string;
  image: string;
  date: string;
}

export interface ExhibitionsConfig {
  label: string;
  headline: string;
  ctaText: string;
  exhibitions: Exhibition[];
}

export interface Collection {
  id: number;
  title: string;
  year: string;
  description: string;
  image: string;
  link?: string;
}

export interface CollectionsConfig {
  label: string;
  headline: string;
  ctaText: string;
  collections: Collection[];
}

export interface TestimonialsConfig {
  quote: string;
  authorName: string;
  authorTitle: string;
  authorImage: string;
}

export interface InfoCard {
  icon: string;
  title: string;
  content: string;
}

export interface VisitConfig {
  label: string;
  headline: string;
  description: string;
  ctaText: string;
  infoCards: InfoCard[];
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterConfig {
  marqueeText: string;
  brandName: string;
  brandDescription: string;
  socialLinks: SocialLink[];
  quickLinks: FooterLink[];
  quickLinksTitle: string;
  contactTitle: string;
  contactItems: string[];
  bottomLinks: FooterLink[];
}

export const siteConfig: SiteConfig = {
  language: "en",
  title: "Abdul Shihan | Full Stack Developer & AI Enthusiast",
  description: "BCA student specializing in Data Science & AI. Building innovative web applications, AI-powered solutions, and IoT projects. Creator of Resume Maker and Travel Smart AI.",
};

export const heroConfig: HeroConfig = {
  brandLeft: "Abdul",
  brandRight: "Shihan",
  tagline: "Full Stack Developer • AI Enthusiast • IoT Explorer",
  badge: "Bangalore, India",
  since: "Since 2023",
  email: "shihanshereef2@gmail.com",
  heroImage: "/images/char-front.png",
  heroImageAlt: "Abdul Shihan - 3D Character",
  scrollText: "Scroll to explore",
  copyrightText: "© 2025 Abdul Shihan",
  navLinks: [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
  socialLinks: [
    { label: "LinkedIn", href: "https://linkedin.com/in/shihan-shereef" },
    { label: "GitHub", href: "https://github.com/shihan-shereef" },
    { label: "Instagram", href: "https://instagram.com" },
  ],
  characterImages: [
    "/images/char-left.png",
    "/images/char-front.png",
    "/images/char-right.png",
    "/images/char-side.png",
  ],
};

export const aboutConfig: AboutConfig = {
  label: "About Me",
  headline: "Building the Future with Code & AI",
  description: "I'm a dedicated BCA student at Yenepoya University (in collaboration with IBM), specializing in Data Science & Artificial Intelligence. With a strong foundation in programming, data analytics, and AI development, I've developed innovative solutions like an AI-powered Travel Planner Agent and a Resume Maker web application. As a Director at the Rotaract Club of Yenepoya, I've honed my leadership and organizational skills through community initiatives.",
  bottomText: "I'm passionate about leveraging technology for real-world solutions. My experience includes an internship at AICTE-IBM SkillsBuild where I built AI applications using Watsonx.ai Studio and IBM Granite. I love exploring new technologies, from IoT devices to cloud computing, and I'm always eager to take on challenging projects that push my boundaries.",
  galleryImages: [
    { src: "/images/IMG_6778.JPG", alt: "Professional portrait", label: "Professional" },
    { src: "/images/20250419_152037.JPG", alt: "Temple visit", label: "Explorer" },
    { src: "/images/tempImagefz8v33.jpg", alt: "Arcade fun", label: "Creative" },
    { src: "/images/tempImagekA9p3f.jpg", alt: "Lake landscape", label: "Nature" },
    { src: "/images/tempImagewLIYzZ.jpg", alt: "Cafe moments", label: "Lifestyle" },
    { src: "/images/tempImageI6e9I9.jpg", alt: "Temple architecture", label: "Heritage" },
  ],
  stats: [
    { value: "8.6", label: "CGPA" },
    { value: "7+", label: "Projects Built" },
    { value: "3+", label: "Years Coding" },
    { value: "1", label: "Microsoft Certification" },
  ],
};

export const exhibitionsConfig: ExhibitionsConfig = {
  label: "Experience & Internships",
  headline: "Professional Journey",
  ctaText: "View Details",
  exhibitions: [
    {
      id: 1,
      title: "AI & Cloud Intern",
      image: "/images/IMG_7009.jpg",
      date: "AICTE-IBM SkillsBuild | Edunet Foundation",
    },
    {
      id: 2,
      title: "Director - Rotaract Club",
      image: "/images/tempImagexLXNEZ.jpg",
      date: "Rotaract Club of Yenepoya",
    },
    {
      id: 3,
      title: "IoT Developer",
      image: "/images/tempImageEBOpX3.jpg",
      date: "Academic Projects",
    },
    {
      id: 4,
      title: "Full Stack Developer",
      image: "/images/tempImageUD4UQ5.jpg",
      date: "Personal Projects",
    },
  ],
};

export const collectionsConfig: CollectionsConfig = {
  label: "Featured Projects",
  headline: "My Creations",
  ctaText: "View Project",
  collections: [
    {
      id: 1,
      title: "Resume Maker",
      year: "2025",
      description: "A modern web application for creating professional resumes with customizable templates. Built with React, TypeScript, and Tailwind CSS. Features real-time preview, PDF export, and multiple design themes. Live at resume-maker-t96i.vercel.app",
      image: "/images/tempImagefz8v33.jpg",
      link: "https://resume-maker-t96i.vercel.app",
    },
    {
      id: 2,
      title: "Travel Smart - AI Travel Planner",
      year: "2024",
      description: "AI-powered travel planner agent using RAG and IBM Granite. Reduces trip-planning time by 60% with 4+ smart features. Deployed on IBM Cloud and used by 50+ users. Built during AICTE-IBM SkillsBuild internship.",
      image: "/images/tempImagekA9p3f.jpg",
      link: "https://github.com/shihan-shereef/Traval_Smart",
    },
    {
      id: 3,
      title: "Emotional AI",
      year: "2024",
      description: "Hackathon project featuring sentiment analysis and prompt engineering. Handles 500+ user inputs with 80% accuracy. Built using Python, NLP libraries, and machine learning techniques.",
      image: "/images/tempImagewLIYzZ.jpg",
      link: "https://colab.research.google.com/drive/1pDSbuTMqmiVLXfsolQiXEokK6z22-KZ2?usp=sharing",
    },
    {
      id: 4,
      title: "IoT Temperature Monitor",
      year: "2025",
      description: "Real-time IoT temperature and humidity monitoring system using ESP8266 and Blynk for remote Wi-Fi access. Academic project demonstrating IoT and cloud integration skills.",
      image: "/images/tempImageoDeSjU.jpg",
      link: "https://github.com/shihan-shereef",
    },
    {
      id: 5,
      title: "CrossFit Clean - Gym Management System",
      year: "2025",
      description: "A premium gym management system and landing page designed for CrossFit Tirur. Features a high-intensity aesthetic with mission-control dashboards, athlete rosters, and performance analytics. Built with a focus on industrial UI/UX and bold aesthetics.",
      image: "/images/gym-project.png",
      link: "https://crossfit-clean.vercel.app/admin",
    },
  ],
};

export const testimonialsConfig: TestimonialsConfig = {
  quote: "The best way to predict the future is to create it. Every line of code, every AI model, and every project brings us closer to solving real-world problems. I believe in leveraging technology to make a meaningful impact.",
  authorName: "Abdul Shihan",
  authorTitle: "Full Stack Developer & AI Enthusiast",
  authorImage: "/images/char-front.png",
};

export const visitConfig: VisitConfig = {
  label: "Get In Touch",
  headline: "Let's Build<br />Something Amazing",
  description: "Whether you have a project in mind, want to collaborate, or just want to say hello, I'd love to hear from you. I'm open to internships, freelance opportunities, and exciting projects in web development and AI.",
  ctaText: "Send Message",
  infoCards: [
    {
      icon: "MapPin",
      title: "Location",
      content: "Bangalore, Karnataka",
    },
    {
      icon: "Clock",
      title: "Availability",
      content: "Open for Internships<br />& Freelance Work",
    },
    {
      icon: "Calendar",
      title: "Education",
      content: "BCA - Data Science & AI<br />Yenepoya University",
    },
    {
      icon: "Ticket",
      title: "Contact",
      content: "shihanshereef2@gmail.com<br />+91 90488 23892",
    },
  ],
};

export const footerConfig: FooterConfig = {
  marqueeText: "FULL STACK DEVELOPER ✦ AI ENTHUSIAST ✦ IOT EXPLORER ✦ REACT ✦ PYTHON ✦ IBM WATSONX ✦ DATA SCIENCE ✦ WEB DEVELOPMENT ✦",
  brandName: "Abdul Shihan",
  brandDescription: "BCA student building innovative web applications and AI solutions. Passionate about creating technology that makes a difference.",
  socialLinks: [
    { label: "LinkedIn", href: "https://linkedin.com/in/shihan-shereef" },
    { label: "GitHub", href: "https://github.com/shihan-shereef" },
    { label: "Twitter", href: "https://twitter.com" },
    { label: "Instagram", href: "https://instagram.com" },
  ],
  quickLinks: [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
  quickLinksTitle: "Quick Links",
  contactTitle: "Contact",
  contactItems: [
    "shihanshereef2@gmail.com",
    "+91 90488 23892",
    "Bangalore, Karnataka",
  ],
  bottomLinks: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
  ],
};
