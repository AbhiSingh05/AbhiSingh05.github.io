/* ------------------------------------------------------------------------------------------------
   Everything personal on the site lives in this file. Change it here and every section follows.

   Drafts: an entry with `confirmed: false` (and any empty photo slot) is visible while you develop
   (`npm run dev`, `npm run build:drafts`) and is left out of the production build.
   Delete the flag, or set it to true, once the detail is right.
   Empty links ("") are hidden everywhere.
   ------------------------------------------------------------------------------------------------ */
import type { Achievement, Job, Photo, Project, SkillGroup, Study } from "./types";

export const site = {
  /**
   * Optional. The final address, without a trailing slash, for the sitemap, canonical link and share cards.
   * Left empty, GitHub Pages and Vercel fill it in when they build. With no address at all, those tags are left out.
   */
  url: "",
  title: "Abhishek Kumar Singh | Full Stack Developer",
  description:
    "Portfolio of Abhishek Kumar Singh, full stack developer and cloud & DevOps enthusiast. Explore eight interactive engineering simulations, projects and experience.",
};

export const person = {
  first: "Abhishek",
  last: "Kumar Singh",
  name: "Abhishek Kumar Singh",
  headline: "Full Stack Developer | Cloud & DevOps Enthusiast",
  focus: "Web applications, cloud and DevOps",
  current: "IT Intern at NTPC Dadri",
  roles: ["Full Stack Developer", "Cloud Enthusiast", "DevOps Enthusiast", "Computer Science Engineer", "IT Intern"],
  location: "Ghaziabad, India",
  lead: "I build interactive web applications, explore cloud technologies and solve real-world problems through technology.",
  about: [
    "I am a Computer Science and Engineering student, full stack developer and cloud & DevOps enthusiast with practical experience in modern web technologies, cloud infrastructure and software development.",
    "Currently, I am working as an IT Intern at NTPC Dadri under the Prime Minister Internship Scheme, gaining practical exposure to enterprise applications, SAP, software testing, documentation and digital transformation.",
  ],
  pillars: [
    { title: "Build", text: "Web applications from React and Next.js interfaces to Node.js services and MongoDB.", sim: "fullstack" as const },
    { title: "Run", text: "Linux servers on AWS, including an OpenVPN server I deployed myself.", sim: "vpn" as const },
    { title: "Learn", text: "Enterprise software, SAP and testing inside a large industrial organisation.", href: "#experience" },
  ],
  photo: { small: "images/profile-320.webp", large: "images/profile-580.webp", alt: "Portrait of Abhishek Kumar Singh in a dark blazer" },
};

export const links = {
  github: "https://github.com/AbhiSingh05",
  linkedin: "https://www.linkedin.com/in/abhishek-singh005/",
  email: "abhisheksingh09904@gmail.com",
  /** Only add a phone number you are happy to show to everyone. */
  phone: "",
  instagram: "",
  /** Put the PDF in public/resume and set the path, e.g. "resume/abhishek-kumar-singh.pdf". */
  resume: "resume/abhishek-kumar-singh.pdf",
};

export const jobs: Job[] = [
  {
    id: "ntpc",
    role: "IT Intern",
    org: "NTPC Limited, Dadri",
    programme: "Prime Minister Internship Scheme (PMIS)",
    department: "Information Technology",
    location: "Dadri, Uttar Pradesh",
    start: "2026-05",
    end: "2027-02",
    endNote: "expected",
    duties: [
      { title: "Material Gate Pass System", text: "Working on the Material Gate Pass System." },
      { title: "IT Asset Management", text: "Working with the IT Asset Management System, which tracks assets through their lifecycle." },
      { title: "Network monitoring", text: "Working on a dashboard for network monitoring and asset discovery." },
      { title: "Testing and validation", text: "Supporting software testing and application validation." },
      { title: "Documentation", text: "Preparing technical documentation and reports." },
      { title: "SAP and enterprise apps", text: "Gaining practical exposure to SAP and enterprise applications." },
      { title: "Industrial IT", text: "Understanding industrial IT infrastructure and digital business processes." },
    ],
    tools: ["SAP", "Enterprise applications", "Software testing", "Technical documentation"],
    photos: [
      { src: "", alt: "Abhishek at NTPC Dadri", wanted: "Approved NTPC photograph 1" },
      { src: "", alt: "Abhishek at NTPC Dadri", wanted: "Approved NTPC photograph 2" },
    ],
  },
  {
    id: "nsut",
    role: "AI and Machine Learning Internship",
    org: "Netaji Subhas University of Technology (NSUT)",
    department: "Centre of Excellence in Artificial Intelligence",
    location: "Dwarka, New Delhi",
    start: "2023-06",
    end: "2023-07",
    duties: [
      { title: "The internship", text: "Two months of artificial intelligence and machine learning at the Centre of Excellence in Artificial Intelligence." },
      { title: "Foundations", text: "Learned the fundamental concepts of artificial intelligence and machine learning." },
      { title: "Algorithms", text: "Explored supervised and unsupervised learning algorithms." },
    ],
    tools: ["Python", "NumPy", "Pandas", "Matplotlib", "Jupyter Notebook"],
    photos: [{ src: "", alt: "NSUT internship certificate", wanted: "NSUT internship certificate" }],
  },
];

export const education: Study[] = [
  {
    title: "Bachelor of Technology, Computer Science and Engineering",
    place: "Raj Kumar Goel Institute of Technology (RKGIT)",
    board: "Dr. A.P.J. Abdul Kalam Technical University (AKTU)",
    when: "2024 – 2027",
    location: "Ghaziabad, Uttar Pradesh",
    now: true,
  },
  {
    title: "Diploma in Computer Engineering",
    place: "Delhi Skill and Entrepreneurship University (DSEU)",
    when: "Completed 2024",
    location: "Delhi, India",
  },
];

/** Projects list these same names in `stack`, which is how the skills map knows what to connect. */
export const skillGroups: SkillGroup[] = [
  { name: "Frontend", skills: ["HTML5", "CSS3", "JavaScript", "React.js", "Next.js", "Tailwind CSS", "Three.js"] },
  { name: "Backend", skills: ["Node.js", "Express.js", "REST APIs", "Socket.io", "Flask"] },
  { name: "Databases", skills: ["MongoDB", "MySQL"] },
  { name: "Cloud and DevOps", skills: ["AWS", "Linux", "Git", "GitHub", "OpenVPN"] },
  { name: "Languages", skills: ["JavaScript", "Python", "C", "Java"] },
];

export const projects: Project[] = [
  {
    id: "snapcart",
    name: "Snapcart",
    kind: "Full stack grocery delivery application",
    summary: "A grocery delivery application built across the whole stack, with live order tracking and AI-suggested replies in the delivery chat.",
    stack: ["Next.js", "React.js", "TypeScript", "MongoDB", "Tailwind CSS", "Node.js", "Socket.io", "Stripe", "Leaflet"],
    features: [
      { text: "Secure user authentication" }, { text: "Real-time order tracking" }, { text: "Live communication with Socket.io" }, { text: "AI-suggested chat replies" }, { text: "Online payment with Stripe" },
      { text: "Product management" }, { text: "Shopping cart" }, { text: "Order management" }, { text: "Admin dashboard" }, { text: "Delivery partner dashboard" }, { text: "Order assignment and OTP delivery verification" },
    ],
    study: [
      { heading: "What it is", text: "Snapcart is a grocery delivery application. One JavaScript stack covers the interface, the server and the data model." },
      { heading: "How the pieces fit", text: "Next.js and React render the interface, styled with Tailwind CSS. Node.js handles server-side work, MongoDB stores the data as documents, and Socket.io carries order updates and messages the moment they happen. Leaflet draws the maps and Stripe takes online payments." },
      { heading: "Challenges and outcome", text: "Write two or three sentences here: the hardest part, what you tried and how it ended.", confirmed: false },
    ],
    architecture: {
      note: "Drawn from the project’s technology stack. Select a part to read what it does.",
      nodes: [
        { id: "ui", label: "Interface", sub: "React.js, Tailwind CSS", detail: "Components for what the shopper sees and presses, styled with utility classes." },
        { id: "next", label: "Application", sub: "Next.js", detail: "Routing and rendering. Pages can be prepared on the server, so the first view arrives ready to read." },
        { id: "node", label: "Server", sub: "Node.js", detail: "Receives requests, applies the rules and talks to the database." },
        { id: "live", label: "Live updates", sub: "Socket.io", detail: "Keeps a connection open, so order tracking and messages arrive without reloading the page." },
        { id: "db", label: "Data", sub: "MongoDB", detail: "Stores records as documents, which suits data such as an order with a list of items inside it." },
      ],
    },
    art: "delivery",
    sim: "delivery",
    repo: { url: "https://github.com/AbhiSingh05/1.snapcartFolder" },
    demo: { url: "https://snapcart-sigma-two.vercel.app/" },
    thumbnail: "images/snapcart.webp",
  },
  {
    id: "openvpn",
    name: "OpenVPN Server on AWS",
    kind: "Self-deployed cloud VPN",
    summary: "A VPN server I deployed on a Linux machine in AWS and reached from different kinds of devices.",
    stack: ["AWS", "Linux", "OpenVPN", "Networking"],
    features: [
      { text: "Cloud server deployment" }, { text: "Encrypted network communication" }, { text: "VPN user management" },
      { text: "Secure remote connectivity" }, { text: "Cross-platform connectivity" }, { text: "Connection troubleshooting" },
    ],
    study: [
      { heading: "What it is", text: "Instead of trusting a commercial VPN, I deployed the server myself: a Linux machine in AWS running OpenVPN. The server has since been shut down, so there is no live version to visit." },
      { heading: "How the pieces fit", text: "A device opens an encrypted tunnel to the server. Traffic leaves from the server, so the local network sees only the tunnel, and websites see the server’s address." },
      { heading: "Challenges and outcome", text: "Write two or three sentences here: firewall rules, certificates or client setup, and what you learned.", confirmed: false },
    ],
    architecture: {
      note: "Conceptual view. No real addresses or settings are shown.",
      nodes: [
        { id: "dev", label: "Devices", sub: "OpenVPN client", detail: "A laptop or phone with an OpenVPN profile. Each user gets their own access, which can be withdrawn." },
        { id: "tun", label: "Tunnel", sub: "Encrypted", detail: "Everything between the device and the server is encrypted, including on public Wi-Fi." },
        { id: "aws", label: "VPN server", sub: "Linux on AWS", detail: "Ends the tunnel, checks who is connecting and forwards the traffic." },
        { id: "net", label: "Internet", sub: "Websites and services", detail: "Sees requests coming from the server’s address rather than the device’s." },
      ],
    },
    art: "vpn",
    sim: "vpn",
  },
  {
    id: "3d-portfolio",
    name: "3D Portfolio Website",
    kind: "Creative frontend",
    summary: "A portfolio with interactive 3D scenes in the browser, animated backgrounds and smooth scrolling.",
    stack: ["React.js", "Three.js", "Tailwind CSS", "GSAP"],
    features: [
      { text: "Interactive 3D elements" }, { text: "Animated backgrounds" }, { text: "Smooth scrolling" }, { text: "Responsive layouts" },
    ],
    study: [
      { heading: "What it is", text: "An exploration of creative frontend development: 3D objects a visitor can interact with, inside an ordinary responsive page." },
      { heading: "How the pieces fit", text: "React composes the page, Three.js renders the scenes and GSAP times the movement." },
      { heading: "Challenges and outcome", text: "Write two or three sentences here: loading heavy models, or making 3D work on phones.", confirmed: false },
    ],
    art: "orbit",
    repo: { url: "https://github.com/AbhiSingh05/3D-Portfolio-Website" },
  },
  {
    id: "ai-image",
    name: "AI Image Generator",
    kind: "AI-powered web application",
    summary: "Type a description, get an image. A web application that turns text prompts into pictures through the Hugging Face API.",
    stack: ["HTML5", "CSS3", "JavaScript", "Hugging Face API"],
    features: [
      { text: "Text prompt input" }, { text: "AI image generation" }, { text: "Image gallery" }, { text: "Loading animations" }, { text: "Error handling" },
    ],
    study: [
      { heading: "What it is", text: "A small application built with plain HTML, CSS and JavaScript around the Hugging Face API." },
      { heading: "How the pieces fit", text: "The prompt goes to the API, a loading animation covers the wait, and the result lands in the gallery. If the request fails, the visitor is told." },
      { heading: "Challenges and outcome", text: "Write two or three sentences here: slow responses, API limits or keeping the key private.", confirmed: false },
    ],
    art: "prompt",
  },
];

export const achievements: Achievement[] = [
  {
    id: "pmis",
    title: "Prime Minister Internship Scheme: Independence Day Event 2026",
    kind: "Event",
    text: "Took part in the Independence Day event as a Prime Minister Internship Scheme intern.",
    date: "2026",
    icon: "flag",
    images: [{ src: "", alt: "Independence Day event 2026", wanted: "Independence Day event photograph" }],
  },
  {
    id: "gfg",
    title: "GeeksforGeeks 60-Day Coding Challenge",
    kind: "Challenge",
    text: "Sixty days of coding practice with GeeksforGeeks.",
    icon: "code",
    images: [{ src: "", alt: "GeeksforGeeks 60-Day Coding Challenge certificate", wanted: "GeeksforGeeks certificate" }],
  },
  {
    id: "nptel",
    title: "NPTEL Certification",
    kind: "Certification",
    text: "Certified through NPTEL.",
    icon: "award",
    images: [{ src: "", alt: "NPTEL certificate", wanted: "NPTEL certificate, course name and date" }],
  },
  {
    id: "tedx",
    title: "TEDx Volunteering Experience",
    kind: "Volunteering",
    text: "Volunteered at a TEDx event.",
    icon: "mic",
    images: [{ src: "", alt: "Volunteering at TEDx", wanted: "TEDx event photograph" }],
  },
  {
    id: "bsdm",
    title: "Rank 4 in Cyber Security, State-Level Skill Championship",
    kind: "Competition",
    text: "Placed fourth in Cyber Security at the state-level championship held by BSDM.",
    date: "2024",
    icon: "trophy",
    images: [{ src: "", alt: "State-Level Skill Championship certificate", wanted: "BSDM championship certificate or photograph" }],
  },
  {
    id: "cisco",
    title: "Python Essentials 2, Cisco",
    kind: "Certification",
    text: "Completed the Python Essentials 2 certification from Cisco.",
    icon: "award",
    images: [{ src: "", alt: "Cisco Python Essentials 2 certificate", wanted: "Cisco certificate and date" }],
  },
  {
    id: "google",
    title: "Google Student Ambassador",
    kind: "Community",
    text: "Served as a Google Student Ambassador.",
    date: "2025",
    icon: "users",
    images: [{ src: "", alt: "Google Student Ambassador", wanted: "Google Student Ambassador photograph or certificate" }],
  },
];

/** The photo gallery appears in production as soon as one photo has a `src`. */
export const gallery: Photo[] = [
  { src: "", alt: "NTPC Dadri", wanted: "Approved NTPC photograph" },
  { src: "", alt: "Independence Day 2026", wanted: "PMIS Independence Day event" },
  { src: "", alt: "TEDx event", wanted: "TEDx volunteering" },
  { src: "", alt: "Professional event", wanted: "Other professional event" },
];
