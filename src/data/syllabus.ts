export interface SyllabusStage {
  stage: number;
  title: string;
  topicCount: number;
  topics: Array<{ id: string; title: string }>;
}

export const MASTER_SYLLABUS_STAGES: SyllabusStage[] = [
  {
    "stage": 1,
    "title": "Understanding the Global Internet",
    "topicCount": 15,
    "topics": [
      {
        "id": "1.1",
        "title": "History and evolution of the internet"
      },
      {
        "id": "1.2",
        "title": "Physical internet infrastructure"
      },
      {
        "id": "1.3",
        "title": "Submarine fiber-optic cables"
      },
      {
        "id": "1.4",
        "title": "Satellite internet and wireless connectivity"
      },
      {
        "id": "1.5",
        "title": "Internet service providers (ISPs) and telecom operators"
      },
      {
        "id": "1.6",
        "title": "Routers, switches, gateways and network devices"
      },
      {
        "id": "1.7",
        "title": "IPv4 and IPv6 addressing"
      },
      {
        "id": "1.8",
        "title": "Public IP, private IP, NAT and subnetting"
      },
      {
        "id": "1.9",
        "title": "DNS, domain names and domain registrars"
      },
      {
        "id": "1.10",
        "title": "HTTP, HTTPS, TLS and SSL"
      },
      {
        "id": "1.11",
        "title": "Packets, ports, TCP, UDP and routing"
      },
      {
        "id": "1.12",
        "title": "Internet exchange points and autonomous systems"
      },
      {
        "id": "1.13",
        "title": "Web servers, hosting and data centers"
      },
      {
        "id": "1.14",
        "title": "Content delivery networks (CDNs)"
      },
      {
        "id": "1.15",
        "title": "Cloud infrastructure and internet governance"
      }
    ]
  },
  {
    "stage": 2,
    "title": "Understanding the Digital Technology Stack",
    "topicCount": 19,
    "topics": [
      {
        "id": "2.1",
        "title": "Programming fundamentals and computational thinking"
      },
      {
        "id": "2.2",
        "title": "Programming languages: Python, JavaScript, TypeScript, Go and others"
      },
      {
        "id": "2.3",
        "title": "HTML, CSS and modern frontend development"
      },
      {
        "id": "2.4",
        "title": "React, Next.js and other frontend frameworks"
      },
      {
        "id": "2.5",
        "title": "Backend development and server-side programming"
      },
      {
        "id": "2.6",
        "title": "Backend frameworks and application architecture"
      },
      {
        "id": "2.7",
        "title": "Full-stack application development"
      },
      {
        "id": "2.8",
        "title": "SQL and relational databases"
      },
      {
        "id": "2.9",
        "title": "PostgreSQL, MySQL and SQLite"
      },
      {
        "id": "2.10",
        "title": "NoSQL databases and Redis"
      },
      {
        "id": "2.11",
        "title": "Database design, indexing and optimization"
      },
      {
        "id": "2.12",
        "title": "APIs, REST, GraphQL and webhooks"
      },
      {
        "id": "2.13",
        "title": "Authentication, authorization and identity management"
      },
      {
        "id": "2.14",
        "title": "Mobile application development: Android and iOS"
      },
      {
        "id": "2.15",
        "title": "Cross-platform development: Flutter and React Native"
      },
      {
        "id": "2.16",
        "title": "Linux, Windows, macOS and operating-system fundamentals"
      },
      {
        "id": "2.17",
        "title": "Git, GitHub, version control and collaboration"
      },
      {
        "id": "2.18",
        "title": "Software architecture, monoliths and microservices"
      },
      {
        "id": "2.19",
        "title": "Testing, cybersecurity, deployment and maintenance"
      }
    ]
  },
  {
    "stage": 3,
    "title": "Artificial Intelligence and Automation",
    "topicCount": 20,
    "topics": [
      {
        "id": "3.1",
        "title": "Artificial intelligence fundamentals"
      },
      {
        "id": "3.2",
        "title": "Machine learning"
      },
      {
        "id": "3.3",
        "title": "Supervised, unsupervised and reinforcement learning"
      },
      {
        "id": "3.4",
        "title": "Deep learning and neural networks"
      },
      {
        "id": "3.5",
        "title": "Natural language processing"
      },
      {
        "id": "3.6",
        "title": "Large language models (LLMs)"
      },
      {
        "id": "3.7",
        "title": "Generative AI: text, image, audio and video"
      },
      {
        "id": "3.8",
        "title": "Model training, inference and fine-tuning"
      },
      {
        "id": "3.9",
        "title": "Hosted AI APIs versus open-weight models"
      },
      {
        "id": "3.10",
        "title": "Prompt engineering and context engineering"
      },
      {
        "id": "3.11",
        "title": "Embeddings and vector databases"
      },
      {
        "id": "3.12",
        "title": "Retrieval-Augmented Generation (RAG)"
      },
      {
        "id": "3.13",
        "title": "AI agents and multi-agent systems"
      },
      {
        "id": "3.14",
        "title": "Tool calling and external integrations"
      },
      {
        "id": "3.15",
        "title": "Workflow automation and orchestration"
      },
      {
        "id": "3.16",
        "title": "AI application development"
      },
      {
        "id": "3.17",
        "title": "Model deployment, hosting and scaling"
      },
      {
        "id": "3.18",
        "title": "AI evaluation, testing and monitoring"
      },
      {
        "id": "3.19",
        "title": "AI security, privacy and responsible use"
      },
      {
        "id": "3.20",
        "title": "AI product development and monetization"
      }
    ]
  },
  {
    "stage": 4,
    "title": "Blockchain and Web3",
    "topicCount": 18,
    "topics": [
      {
        "id": "4.1",
        "title": "Blockchain fundamentals"
      },
      {
        "id": "4.2",
        "title": "Distributed ledgers and consensus"
      },
      {
        "id": "4.3",
        "title": "Cryptography and digital signatures"
      },
      {
        "id": "4.4",
        "title": "Bitcoin and digital scarcity"
      },
      {
        "id": "4.5",
        "title": "Proof of Work and Proof of Stake"
      },
      {
        "id": "4.6",
        "title": "Ethereum and blockchain ecosystems"
      },
      {
        "id": "4.7",
        "title": "Smart contracts"
      },
      {
        "id": "4.8",
        "title": "Solidity and smart contract development"
      },
      {
        "id": "4.9",
        "title": "Layer 1 blockchains"
      },
      {
        "id": "4.10",
        "title": "Layer 2 networks and rollups"
      },
      {
        "id": "4.11",
        "title": "Wallets, private keys and custody"
      },
      {
        "id": "4.12",
        "title": "Tokens and token standards"
      },
      {
        "id": "4.13",
        "title": "Stablecoins and digital payments"
      },
      {
        "id": "4.14",
        "title": "Decentralized applications (dApps)"
      },
      {
        "id": "4.15",
        "title": "Decentralized finance (DeFi)"
      },
      {
        "id": "4.16",
        "title": "NFTs and digital ownership"
      },
      {
        "id": "4.17",
        "title": "Tokenization and real-world assets"
      },
      {
        "id": "4.18",
        "title": "Decentralized identity and Web3 infrastructure"
      }
    ]
  },
  {
    "stage": 5,
    "title": "Digital Business Models and Monetization",
    "topicCount": 20,
    "topics": [
      {
        "id": "5.1",
        "title": "Digital business fundamentals"
      },
      {
        "id": "5.2",
        "title": "Software as a Service (SaaS)"
      },
      {
        "id": "5.3",
        "title": "Subscription business models"
      },
      {
        "id": "5.4",
        "title": "Licensing and software ownership"
      },
      {
        "id": "5.5",
        "title": "E-commerce and online retail"
      },
      {
        "id": "5.6",
        "title": "Digital marketplaces"
      },
      {
        "id": "5.7",
        "title": "API and infrastructure monetization"
      },
      {
        "id": "5.8",
        "title": "Advertising and affiliate revenue"
      },
      {
        "id": "5.9",
        "title": "Media and content monetization"
      },
      {
        "id": "5.10",
        "title": "Online education and digital products"
      },
      {
        "id": "5.11",
        "title": "Consulting and software agencies"
      },
      {
        "id": "5.12",
        "title": "Transaction fees and commissions"
      },
      {
        "id": "5.13",
        "title": "Freemium and usage-based pricing"
      },
      {
        "id": "5.14",
        "title": "Customer acquisition cost (CAC)"
      },
      {
        "id": "5.15",
        "title": "Customer lifetime value (LTV)"
      },
      {
        "id": "5.16",
        "title": "Churn, retention and recurring revenue"
      },
      {
        "id": "5.17",
        "title": "Gross margin and unit economics"
      },
      {
        "id": "5.18",
        "title": "Cash flow, budgeting and profitability"
      },
      {
        "id": "5.19",
        "title": "Sales, marketing and customer acquisition"
      },
      {
        "id": "5.20",
        "title": "Business strategy and competitive positioning"
      }
    ]
  },
  {
    "stage": 6,
    "title": "Building Our First Digital Products and Businesses",
    "topicCount": 20,
    "topics": [
      {
        "id": "6.1",
        "title": "Identifying real customer problems"
      },
      {
        "id": "6.2",
        "title": "Market research and competitor analysis"
      },
      {
        "id": "6.3",
        "title": "Customer interviews and validation"
      },
      {
        "id": "6.4",
        "title": "Finding product-market fit"
      },
      {
        "id": "6.5",
        "title": "Business plans and product strategy"
      },
      {
        "id": "6.6",
        "title": "Product requirements and specifications"
      },
      {
        "id": "6.7",
        "title": "User experience and interface design"
      },
      {
        "id": "6.8",
        "title": "Wireframing and prototyping"
      },
      {
        "id": "6.9",
        "title": "Minimum Viable Product (MVP)"
      },
      {
        "id": "6.10",
        "title": "Selecting technology and architecture"
      },
      {
        "id": "6.11",
        "title": "Managed authentication and identity"
      },
      {
        "id": "6.12",
        "title": "Payment gateway integration"
      },
      {
        "id": "6.13",
        "title": "Building websites and web applications"
      },
      {
        "id": "6.14",
        "title": "Building SaaS and AI products"
      },
      {
        "id": "6.15",
        "title": "Testing and quality assurance"
      },
      {
        "id": "6.16",
        "title": "Deployment and product launch"
      },
      {
        "id": "6.17",
        "title": "Sales and acquiring the first customers"
      },
      {
        "id": "6.18",
        "title": "Customer onboarding and support"
      },
      {
        "id": "6.19",
        "title": "Feedback, retention and product improvement"
      },
      {
        "id": "6.20",
        "title": "Scaling a validated product"
      }
    ]
  },
  {
    "stage": 7,
    "title": "Media, Content and Audience Networks",
    "topicCount": 16,
    "topics": [
      {
        "id": "7.1",
        "title": "Digital media business models"
      },
      {
        "id": "7.2",
        "title": "Content strategy and planning"
      },
      {
        "id": "7.3",
        "title": "Website and blog publishing"
      },
      {
        "id": "7.4",
        "title": "Search engine optimization (SEO)"
      },
      {
        "id": "7.5",
        "title": "Search engine marketing"
      },
      {
        "id": "7.6",
        "title": "YouTube and video publishing"
      },
      {
        "id": "7.7",
        "title": "Social media platforms and distribution"
      },
      {
        "id": "7.8",
        "title": "Podcasting and audio publishing"
      },
      {
        "id": "7.9",
        "title": "Newsletter and email marketing"
      },
      {
        "id": "7.10",
        "title": "Digital magazines and knowledge portals"
      },
      {
        "id": "7.11",
        "title": "Audience building and community management"
      },
      {
        "id": "7.12",
        "title": "Brand building and content marketing"
      },
      {
        "id": "7.13",
        "title": "Sponsorship and advertising"
      },
      {
        "id": "7.14",
        "title": "Affiliate marketing"
      },
      {
        "id": "7.15",
        "title": "Membership and paid communities"
      },
      {
        "id": "7.16",
        "title": "Monetizing audiences through your own products"
      }
    ]
  },
  {
    "stage": 8,
    "title": "Marketplaces and Digital Platforms",
    "topicCount": 15,
    "topics": [
      {
        "id": "8.1",
        "title": "Platform business models"
      },
      {
        "id": "8.2",
        "title": "Marketplace architecture"
      },
      {
        "id": "8.3",
        "title": "Buyer and seller ecosystems"
      },
      {
        "id": "8.4",
        "title": "Two-sided and multi-sided markets"
      },
      {
        "id": "8.5",
        "title": "Marketplace cold-start problem"
      },
      {
        "id": "8.6",
        "title": "Supply and demand acquisition"
      },
      {
        "id": "8.7",
        "title": "Seller onboarding and verification"
      },
      {
        "id": "8.8",
        "title": "Buyer onboarding and conversion"
      },
      {
        "id": "8.9",
        "title": "Search, discovery and matching"
      },
      {
        "id": "8.10",
        "title": "Reviews, reputation and trust systems"
      },
      {
        "id": "8.11",
        "title": "Payments, commissions and escrow"
      },
      {
        "id": "8.12",
        "title": "Dispute resolution and fraud prevention"
      },
      {
        "id": "8.13",
        "title": "Marketplace operations"
      },
      {
        "id": "8.14",
        "title": "Network effects and platform growth"
      },
      {
        "id": "8.15",
        "title": "Marketplace monetization and expansion"
      }
    ]
  },
  {
    "stage": 9,
    "title": "Building Our Own Technology Infrastructure",
    "topicCount": 18,
    "topics": [
      {
        "id": "9.1",
        "title": "Enterprise technology architecture"
      },
      {
        "id": "9.2",
        "title": "Cloud infrastructure management"
      },
      {
        "id": "9.3",
        "title": "Centralized identity and Single Sign-On (SSO)"
      },
      {
        "id": "9.4",
        "title": "Multi-tenant systems"
      },
      {
        "id": "9.5",
        "title": "Shared authentication and authorization"
      },
      {
        "id": "9.6",
        "title": "Central billing and subscription infrastructure"
      },
      {
        "id": "9.7",
        "title": "Payment integration architecture"
      },
      {
        "id": "9.8",
        "title": "Shared API gateway"
      },
      {
        "id": "9.9",
        "title": "AI gateway and model routing"
      },
      {
        "id": "9.10",
        "title": "Data warehouses and analytics infrastructure"
      },
      {
        "id": "9.11",
        "title": "Docker and containerization"
      },
      {
        "id": "9.12",
        "title": "CI/CD and DevOps"
      },
      {
        "id": "9.13",
        "title": "Infrastructure as Code"
      },
      {
        "id": "9.14",
        "title": "Database replication and backups"
      },
      {
        "id": "9.15",
        "title": "Disaster recovery and business continuity"
      },
      {
        "id": "9.16",
        "title": "Monitoring and observability"
      },
      {
        "id": "9.17",
        "title": "Cloud security and infrastructure protection"
      },
      {
        "id": "9.18",
        "title": "FinOps and infrastructure cost optimization"
      }
    ]
  },
  {
    "stage": 10,
    "title": "Employment, Education and Entrepreneurship Network",
    "topicCount": 15,
    "topics": [
      {
        "id": "10.1",
        "title": "Online education business models"
      },
      {
        "id": "10.2",
        "title": "Learning management systems (LMS)"
      },
      {
        "id": "10.3",
        "title": "Curriculum and course development"
      },
      {
        "id": "10.4",
        "title": "Practical, project-based education"
      },
      {
        "id": "10.5",
        "title": "Technical training and certification"
      },
      {
        "id": "10.6",
        "title": "Skills assessment and competency evaluation"
      },
      {
        "id": "10.7",
        "title": "Freelance marketplaces"
      },
      {
        "id": "10.8",
        "title": "Remote job platforms"
      },
      {
        "id": "10.9",
        "title": "Internship and employment networks"
      },
      {
        "id": "10.10",
        "title": "Recruitment and talent management"
      },
      {
        "id": "10.11",
        "title": "Developer and professional communities"
      },
      {
        "id": "10.12",
        "title": "Startup incubation and acceleration"
      },
      {
        "id": "10.13",
        "title": "Mentorship and business partnerships"
      },
      {
        "id": "10.14",
        "title": "Startup funding and equity structures"
      },
      {
        "id": "10.15",
        "title": "Building a talent-to-opportunity ecosystem"
      }
    ]
  },
  {
    "stage": 11,
    "title": "International Business and Global Expansion",
    "topicCount": 16,
    "topics": [
      {
        "id": "11.1",
        "title": "International business fundamentals"
      },
      {
        "id": "11.2",
        "title": "Global market research"
      },
      {
        "id": "11.3",
        "title": "Country and market selection"
      },
      {
        "id": "11.4",
        "title": "International business structures"
      },
      {
        "id": "11.5",
        "title": "Internationalization (i18n)"
      },
      {
        "id": "11.6",
        "title": "Localization (l10n)"
      },
      {
        "id": "11.7",
        "title": "Multi-currency systems"
      },
      {
        "id": "11.8",
        "title": "International payment gateways"
      },
      {
        "id": "11.9",
        "title": "UPI, PIX, SEPA and other local payment rails"
      },
      {
        "id": "11.10",
        "title": "Foreign exchange and currency risk"
      },
      {
        "id": "11.11",
        "title": "Global pricing and purchasing power parity"
      },
      {
        "id": "11.12",
        "title": "GST, VAT and international taxation"
      },
      {
        "id": "11.13",
        "title": "GDPR, India's DPDP framework and data protection"
      },
      {
        "id": "11.14",
        "title": "Merchant of Record (MoR) and Employer of Record (EOR)"
      },
      {
        "id": "11.15",
        "title": "International hiring and remote operations"
      },
      {
        "id": "11.16",
        "title": "Global customer support and partnerships"
      }
    ]
  },
  {
    "stage": 12,
    "title": "Integrating the Complete Digital Ecosystem",
    "topicCount": 15,
    "topics": [
      {
        "id": "12.1",
        "title": "Holding company and corporate group structures"
      },
      {
        "id": "12.2",
        "title": "Parent company and subsidiary relationships"
      },
      {
        "id": "12.3",
        "title": "Intellectual property ownership"
      },
      {
        "id": "12.4",
        "title": "Brand and portfolio management"
      },
      {
        "id": "12.5",
        "title": "Operating divisions and business leadership"
      },
      {
        "id": "12.6",
        "title": "Profit and loss responsibility for each division"
      },
      {
        "id": "12.7",
        "title": "Shared technology and infrastructure"
      },
      {
        "id": "12.8",
        "title": "Cross-product customer identity"
      },
      {
        "id": "12.9",
        "title": "Shared customer and business networks"
      },
      {
        "id": "12.10",
        "title": "Ecosystem distribution and customer flywheels"
      },
      {
        "id": "12.11",
        "title": "Cross-selling and product integration"
      },
      {
        "id": "12.12",
        "title": "Capital allocation and reinvestment"
      },
      {
        "id": "12.13",
        "title": "Partnerships, acquisitions and joint ventures"
      },
      {
        "id": "12.14",
        "title": "Risk management and corporate governance"
      },
      {
        "id": "12.15",
        "title": "Long-term ecosystem strategy and succession"
      }
    ]
  }
];

const SYLLABUS_PROGRESS_KEY = 'special_sense_syllabus_progress_v1';

export interface SyllabusProgress {
  completedIds: string[];
  currentStage: number;
  currentTopicId: string;
}

export function loadSyllabusProgress(): SyllabusProgress {
  try {
    const raw = localStorage.getItem(SYLLABUS_PROGRESS_KEY);
    if (raw) return JSON.parse(raw) as SyllabusProgress;
  } catch {}
  return { completedIds: [], currentStage: 1, currentTopicId: '1.1' };
}

export function saveSyllabusProgress(progress: SyllabusProgress): void {
  localStorage.setItem(SYLLABUS_PROGRESS_KEY, JSON.stringify(progress));
}
