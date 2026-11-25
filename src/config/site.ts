import { Rocket, Brain, Hammer, Users, Binary, Globe, Trophy, Wrench, Sparkles } from "lucide-react";

export const site = {
  name: "AlgoZenith",
  chapter: "SRMCEM Chapter",
  tagline: "Start early. Learn smart. Build better. Grow together.",
  description:
    "AlgoZenith SRMCEM Chapter is a campus technical learning community for DSA, development, hackathons and real-world projects.",
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Learning",
    href: "/learning",
    children: [
      { label: "Learning Hub", href: "/learning", desc: "DSA, development and developer tools" },
      { label: "First-year roadmap", href: "/learning/roadmap", desc: "Month-by-month guide" },
      { label: "Resources", href: "/resources", desc: "Notes, sheets and guides" },
      { label: "Mentors", href: "/mentors", desc: "Find guidance" },
    ],
  },
  { label: "Events", href: "/events" },
  { label: "Competitions", href: "/competitions" },
  { label: "Resources", href: "/resources" },
  { label: "Our Team", href: "/team" },
  { label: "Join Us", href: "/join" },
];

export const footerLinks = {
  quick: [
    { label: "About", href: "/about" },
    { label: "Events", href: "/events" },
    { label: "Competitions", href: "/competitions" },
    { label: "Projects", href: "/projects" },
    { label: "Opportunities", href: "/opportunities" },
    { label: "Gallery", href: "/gallery" },
    { label: "Announcements", href: "/announcements" },
    { label: "Contact", href: "/contact" },
  ],
  learning: [
    { label: "Learning Hub", href: "/learning" },
    { label: "First-year roadmap", href: "/learning/roadmap" },
    { label: "Resources", href: "/resources" },
    { label: "Mentors", href: "/mentors" },
  ],
};

export const philosophies = [
  { icon: Rocket, title: "Start early", text: "Build technical foundations from the first year, before placement season sets the pace." },
  { icon: Brain, title: "Learn smart", text: "Pick the right tools, topics and problem-solving habits instead of collecting random tutorials." },
  { icon: Hammer, title: "Build better", text: "Turn what you learn into projects, products and experience you can show." },
  { icon: Users, title: "Grow together", text: "Learn with peers and mentors through events, contests and team projects." },
];

export const domains = [
  { icon: Binary, title: "Data Structures & Algorithms", text: "From arrays to dynamic programming.", href: "/learning#dsa" },
  { icon: Globe, title: "Web Development", text: "HTML, CSS, JavaScript, React and full-stack.", href: "/learning#development" },
  { icon: Trophy, title: "Competitive Programming", text: "Contests, practice and timed problem-solving.", href: "/learning/competitive-programming" },
  { icon: Wrench, title: "Developer Tools", text: "VS Code, Git, GitHub, LinkedIn and AI assistants.", href: "/learning#toolkit" },
  { icon: Sparkles, title: "Emerging Technologies", text: "Explore AI, cloud and what comes next.", href: "/resources" },
];

export const interests = [
  "DSA", "Web Development", "Competitive Programming", "Developer Tools", "Hackathons", "AI / ML", "Open Source",
];

export const branches = ["CSE", "CSE (AI/ML)", "IT", "ECE", "EEE", "Mechanical", "Civil", "Other"];

/** Illustrative roadmap from the PRD. Not a mandatory academic calendar. */
export const roadmap = [
  { id: "m1", label: "Month 1", title: "Programming fundamentals", summary: "Get comfortable thinking in code: variables, control flow, functions and debugging.", learn: ["Pick one language (C++, Java or Python)", "Loops, conditionals, functions", "Reading error messages", "Small daily exercises"], outcome: "You can write and debug small programs on your own.", topic: "programming-fundamentals" },
  { id: "m2", label: "Month 2", title: "Git, GitHub and VS Code", summary: "Set up a real workflow so everything you build is versioned and shareable.", learn: ["VS Code setup and extensions", "init, add, commit, push, branch", "Creating a GitHub profile and repos", "Pull request basics"], outcome: "Your first repositories are live on GitHub.", topic: "git-and-github" },
  { id: "m3", label: "Month 3", title: "DSA fundamentals", summary: "Start the problem-solving habit with arrays, strings and complexity.", learn: ["Time and space complexity", "Arrays and strings", "Searching and basic sorting", "Easy practice problems"], outcome: "You can solve easy problems and explain your approach.", topic: "arrays-and-strings" },
  { id: "m4", label: "Month 4", title: "HTML, CSS and JavaScript", summary: "Learn how the web is built and make pages that respond to people.", learn: ["Semantic HTML", "CSS layout: flexbox and grid", "JavaScript fundamentals and the DOM", "Fetching data from an API"], outcome: "You can build a responsive page with basic interactivity.", topic: "html" },
  { id: "m5", label: "Month 5", title: "Build a first mini project", summary: "Combine what you know into one small, finished project.", learn: ["Choose a small scope", "Plan features before coding", "Commit often", "Deploy it"], outcome: "A deployed mini project with a README.", topic: "real-world-projects" },
  { id: "m6", label: "Month 6", title: "LinkedIn, GitHub portfolio and resume", summary: "Present your work so mentors, recruiters and teammates can find it.", learn: ["LinkedIn profile basics", "Pin projects and write READMEs", "One-page resume", "Ask for feedback"], outcome: "A profile and resume you are comfortable sharing.", topic: "linkedin" },
  { id: "m78", label: "Months 7-8", title: "Intermediate DSA and development", summary: "Go deeper: recursion, linked lists, stacks, queues, and a backend.", learn: ["Recursion and backtracking", "Linked lists, stacks, queues", "React and a simple backend", "Databases and APIs"], outcome: "You can build a small full-stack feature and solve medium problems.", topic: "recursion-and-backtracking" },
  { id: "m910", label: "Months 9-10", title: "Hackathons and team projects", summary: "Practice building with others under real constraints.", learn: ["Form a team", "Scope a 24-48 hour build", "Divide work with Git branches", "Present your idea"], outcome: "First hackathon or team project experience.", topic: "full-stack-development" },
  { id: "m1112", label: "Months 11-12", title: "Portfolio improvement and interview preparation", summary: "Polish your best work and prepare for internships and interviews.", learn: ["Improve your strongest projects", "Trees, graphs and dynamic programming practice", "Mock interviews with peers", "Apply to opportunities"], outcome: "A stronger portfolio and a repeatable practice routine.", topic: "dynamic-programming" },
];
