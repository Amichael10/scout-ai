import { DEFAULT_PROVIDERS_STATE } from "./ai-providers";
import type {
  ExpertProfile,
  OutreachDraft,
  ResearchProject,
  ScoutSettings,
  ShortlistEntry,
  WorkflowStep,
  WorkspaceActivityEvent,
} from "@/types/scout";

export const DEFAULT_WORKFLOW_STEPS: Omit<WorkflowStep, "status">[] = [
  {
    id: "step-1",
    number: "01",
    title: "Analysing research brief",
    description: "Decomposing client question into core hypotheses and scope boundaries.",
  },
  {
    id: "step-2",
    number: "02",
    title: "Defining expert search criteria",
    description: "Mapping target roles, geographies, experience thresholds, and exclusions.",
  },
  {
    id: "step-3",
    number: "03",
    title: "Searching expert database",
    description: "Querying verified domain profiles and adjacent industry operators.",
  },
  {
    id: "step-4",
    number: "04",
    title: "Evaluating candidate relevance",
    description: "Cross-referencing career history against criteria and flagging ambiguities.",
  },
  {
    id: "step-5",
    number: "05",
    title: "Ranking expert matches",
    description: "Scoring evidence coverage and identifying screening verification gaps.",
  },
  {
    id: "step-6",
    number: "06",
    title: "Preparing research recommendations",
    description: "Synthesizing shortlist candidates, screening questions, and outreach drafts.",
  },
];

export const SEED_EXPERTS: ExpertProfile[] = [
  {
    id: "exp-david-okafor",
    name: "David Okafor",
    title: "Former Head of Digital Payments",
    company: "Paystack (Alumni) · Zenith Digital Advisory",
    previousCompany: "Zenith Bank",
    location: "Lagos, Nigeria",
    country: "Nigeria",
    yearsExperience: 11,
    industries: ["Financial services", "Banking", "Fintech", "Digital payments"],
    skills: ["Instant Payments", "SME Acquiring", "NIBSS Rails", "USSD & Mobile Banking", "Checkout Conversion"],
    matchScore: 92,
    matchLabel: "Excellent match",
    oneLineSummary:
      "Led digital payment rails and merchant acceptance products across Tier-1 Nigerian banks and high-growth fintechs for 11 years.",
    bio: "David Okafor spent seven years building retail and SME digital banking channels at a Tier-1 Nigerian commercial bank before leading merchant payment operations at a major Lagos fintech. He advises payment orchestrators on NIBSS instant payment reliability, bank-to-fintech partnerships, and merchant fee sensitivity.",
    careerHistory: [
      {
        role: "Independent Payments & Banking Advisor",
        company: "Zenith Digital Advisory",
        period: "2024 – Present",
        location: "Lagos, Nigeria",
        highlight: "Advises commercial banks and B2B payment platforms on instant transfer reliability and SME onboarding.",
      },
      {
        role: "Head of Digital Payments",
        company: "Paystack",
        period: "2020 – 2024",
        location: "Lagos, Nigeria",
        highlight: "Scaled bank-transfer checkout and merchant settlement workflows for 60,000+ Nigerian SMBs.",
      },
      {
        role: "Product Lead, Retail Digital Channels",
        company: "Zenith Bank",
        period: "2015 – 2020",
        location: "Lagos, Nigeria",
        highlight: "Managed mobile app redesign and USSD transaction routing across 4.2M active retail customers.",
      },
    ],
    whyMatch: {
      recommendation:
        "This expert appears highly relevant to the research objective. However, their direct involvement in rural or low-income financial inclusion initiatives should be confirmed during screening.",
      uncertaintyNote:
        "Match score is an illustrative estimate based on structured profile fields. Direct experience with unbanked segments is inferred rather than explicitly verified.",
      criteriaBreakdown: [
        {
          criterion: "Relevant industry experience",
          strength: "strong",
          summary: "Has extensive experience across traditional Nigerian banking and modern digital payments.",
          verifiedEvidence: [
            "11 years in Nigerian financial services and digital payments (Demo Profile Record).",
            "Senior product leadership roles at both a Tier-1 commercial bank and a leading PSP.",
          ],
          aiInferred: [
            "Likely possesses nuanced perspective on bank vs. fintech competitive dynamics.",
          ],
          missingOrUnverified: [],
        },
        {
          criterion: "Nigerian market knowledge",
          strength: "strong",
          summary: "Has worked continuously in the Nigerian financial services ecosystem in Lagos.",
          verifiedEvidence: [
            "Based in Lagos, Nigeria across all three documented career engagements.",
            "Direct experience with NIBSS instant payment settlement flows.",
          ],
          aiInferred: [],
          missingOrUnverified: [],
        },
        {
          criterion: "Payments product experience",
          strength: "strong",
          summary: "Has direct experience launching and scaling digital payment products for SMEs.",
          verifiedEvidence: [
            "Led merchant checkout and bank-transfer settlement products for 60,000+ SMBs.",
          ],
          aiInferred: [
            "Can speak concretely to SME trust barriers and transfer failure recovery.",
          ],
          missingOrUnverified: [],
        },
        {
          criterion: "Financial inclusion experience",
          strength: "partial",
          summary: "Profile suggests adjacent USSD and retail channel exposure, but direct financial inclusion work needs validation.",
          verifiedEvidence: [
            "Managed USSD transaction routing during commercial banking tenure (2015–2020).",
          ],
          aiInferred: [
            "Adjacent exposure to mass-market mobile banking adoption.",
          ],
          missingOrUnverified: [
            "No documented mandate specifically targeting unbanked or rural northern Nigerian segments.",
          ],
        },
      ],
    },
    researchRelevance:
      "Ideal for unpacking SME payment adoption, bank-transfer reliability, and why merchants switch between incumbent banks and fintech wallets.",
    informationGaps: [
      "Direct involvement in rural or last-mile financial inclusion programmes",
      "Exposure to Northern Nigeria agent distribution economics",
    ],
    defaultScreeningQuestions: [
      "In your work on USSD and mobile channels, what drove adoption outside major urban commercial centres?",
      "Where do Tier-1 Nigerian banks still hold trust advantages over fintech wallets for small business owners?",
      "Have you worked directly on any CBN-backed financial inclusion or Tier-1 KYC onboarding initiatives?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-african-fintech"],
  },
  {
    id: "exp-emmanuel-bello",
    name: "Emmanuel Bello",
    title: "Financial Inclusion Consultant",
    company: "EFInA Advisory Fellow · Independent",
    previousCompany: "Central Bank Digital Inclusion Unit",
    location: "Abuja, Nigeria",
    country: "Nigeria",
    yearsExperience: 13,
    industries: ["Financial services", "Banking", "Financial inclusion", "Policy & Regulation"],
    skills: ["Tiered KYC", "Agent Networks", "Rural Financial Access", "CBN Policy", "Mobile Money"],
    matchScore: 96,
    matchLabel: "Excellent match",
    oneLineSummary:
      "13 years designing tiered KYC frameworks, CBN agent banking policy, and rural financial access programmes across Nigeria.",
    bio: "Emmanuel Bello is an Abuja-based financial inclusion specialist who previously advised policy teams on Nigeria's National Financial Inclusion Strategy. He works with commercial banks, payment service banks, and development finance institutions to measure adoption friction among low-income and micro-merchant cohorts.",
    careerHistory: [
      {
        role: "Principal Financial Inclusion Consultant",
        company: "Bello Inclusion Partners",
        period: "2021 – Present",
        location: "Abuja, Nigeria",
        highlight: "Conducts field adoption diagnostics across 14 Nigerian states for commercial banks and PSBs.",
      },
      {
        role: "Senior Research Fellow",
        company: "EFInA Access Advisory",
        period: "2017 – 2021",
        location: "Lagos / Abuja, Nigeria",
        highlight: "Co-authored national demand-side surveys on mobile money trust, NIN/BVN friction, and agent liquidity.",
      },
      {
        role: "Regulatory Analyst, Inclusive Finance",
        company: "Financial Policy Secretariat",
        period: "2013 – 2017",
        location: "Abuja, Nigeria",
        highlight: "Supported sandbox policy guidelines for Payment Service Banks and shared agent expansion.",
      },
    ],
    whyMatch: {
      recommendation:
        "Exceptional anchor expert for policy, trust, and last-mile adoption barriers. Pair with a commercial fintech operator to balance regulatory perspective with unit-economics detail.",
      uncertaintyNote:
        "Recent product-level conversion metrics from private fintechs may be second-hand since his recent work is advisory.",
      criteriaBreakdown: [
        {
          criterion: "Financial inclusion experience",
          strength: "strong",
          summary: "Deep, primary expertise across Nigerian financial inclusion research and policy design.",
          verifiedEvidence: [
            "13 years focused on Nigeria's financial inclusion strategy and field adoption studies.",
            "Led multi-state demand-side adoption surveys.",
          ],
          aiInferred: [],
          missingOrUnverified: [],
        },
        {
          criterion: "Nigerian market knowledge",
          strength: "strong",
          summary: "Abuja-based with nationwide field coverage across urban and rural regions.",
          verifiedEvidence: ["Work spans 14 Nigerian states including northern agent corridors."],
          aiInferred: [],
          missingOrUnverified: [],
        },
        {
          criterion: "Digital banking & mobile money",
          strength: "strong",
          summary: "Directly evaluated Payment Service Bank licensing and digital wallet adoption barriers.",
          verifiedEvidence: ["Advised on PSB regulatory frameworks and BVN/NIN onboarding friction."],
          aiInferred: ["Strong grasp of why users abandon onboarding flows."],
          missingOrUnverified: ["Hands-on P&L ownership of a consumer fintech app."],
        },
      ],
    },
    researchRelevance:
      "Unmatched clarity on regulatory constraints, identity verification (BVN/NIN) drop-off, and non-urban digital banking adoption.",
    informationGaps: [
      "Direct P&L or growth-marketing ownership inside a commercial fintech",
    ],
    defaultScreeningQuestions: [
      "Which identity or regulatory friction points currently cause the highest drop-off in Tier-1 digital account opening?",
      "How has Payment Service Bank licensing changed adoption compared with traditional bank agent networks?",
      "What recent field studies have you led in the past 18 months?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-emerging-lending"],
  },
  {
    id: "exp-sarah-adeyemi",
    name: "Sarah Adeyemi",
    title: "Fintech Product Director",
    company: "Moniepoint (Former) · RemitFlow",
    previousCompany: "Flutterwave",
    location: "London, United Kingdom",
    country: "United Kingdom",
    yearsExperience: 9,
    industries: ["Fintech", "Digital payments", "Financial services"],
    skills: ["SME Banking", "POS Networks", "Product Strategy", "Cross-Border Payments", "Merchant Credit"],
    matchScore: 91,
    matchLabel: "Excellent match",
    oneLineSummary:
      "Directed SME digital banking and merchant working-capital products in Lagos before expanding West African diaspora rails from London.",
    bio: "Sarah Adeyemi spent six years in Lagos leading SME business banking and POS merchant tooling at major Nigerian fintechs before relocating to London to oversee diaspora-to-Nigeria payment corridors. She bridges product execution inside Nigeria with investor and cross-border infrastructure perspectives.",
    careerHistory: [
      {
        role: "Director of Product, Africa Corridors",
        company: "RemitFlow",
        period: "2024 – Present",
        location: "London, UK",
        highlight: "Oversees UK-to-Nigeria wallet payouts and FX settlement partnerships.",
      },
      {
        role: "Senior Product Manager, Business Banking",
        company: "Moniepoint",
        period: "2021 – 2024",
        location: "Lagos, Nigeria",
        highlight: "Launched automated reconciliation and instant business accounts for informal retail merchants.",
      },
      {
        role: "Product Manager, Consumer Payments",
        company: "Flutterwave",
        period: "2018 – 2021",
        location: "Lagos, Nigeria",
        highlight: "Built bill-pay and virtual account collections for Nigerian digital merchants.",
      },
    ],
    whyMatch: {
      recommendation:
        "Strong match for understanding how Nigerian fintechs win small business owners away from incumbent banks.",
      uncertaintyNote:
        "Relocated to London in 2024; verify recency of hands-on insight into post-2024 CBN KYC enforcement changes.",
      criteriaBreakdown: [
        {
          criterion: "Fintech & SME banking",
          strength: "strong",
          summary: "Direct product leadership on Nigeria's largest SME merchant banking platforms.",
          verifiedEvidence: [
            "6 years in Lagos building SME business accounts and bill-payment products.",
          ],
          aiInferred: ["Deep operational understanding of merchant retention drivers."],
          missingOrUnverified: [],
        },
        {
          criterion: "Nigerian market knowledge",
          strength: "good",
          summary: "Deep Lagos track record, currently based in London focusing on diaspora corridors.",
          verifiedEvidence: ["Worked in Lagos from 2018 to 2024."],
          aiInferred: ["Maintains active ties with Nigerian settlement partners."],
          missingOrUnverified: ["Direct domestic product ownership since mid-2024."],
        },
      ],
    },
    researchRelevance:
      "Essential perspective on why Nigerian micro-merchants adopt fintech business accounts and POS terminals over traditional banks.",
    informationGaps: [
      "Direct visibility into 2025–2026 domestic retail app retention metrics",
    ],
    defaultScreeningQuestions: [
      "What specific product pain points caused small business owners to switch from Tier-1 banks to fintech business accounts?",
      "How much of your current role involves domestic Nigerian payment rails versus UK-Nigeria corridors?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-african-fintech"],
  },
  {
    id: "exp-tunde-akinola",
    name: "Tunde Akinola",
    title: "Former VP, Digital Banking",
    company: "Access Bank Digital Lab (Alumni)",
    previousCompany: "Access Bank",
    location: "Lagos, Nigeria",
    country: "Nigeria",
    yearsExperience: 14,
    industries: ["Banking", "Financial services", "Digital payments"],
    skills: ["Retail Banking", "Core Banking Modernization", "Bank-Fintech Competition", "Open Banking", "Digital Lending"],
    matchScore: 89,
    matchLabel: "Strong match",
    oneLineSummary:
      "Led digital banking transformation and retail mobile channels at a Tier-1 Nigerian bank for over a decade.",
    bio: "Tunde Akinola served as VP of Digital Banking where he oversaw mobile banking apps, USSD revenue, digital nano-lending, and open banking partnerships. He brings candid insider insight into why legacy banks struggle with agility yet retain balance-sheet and trust advantages.",
    careerHistory: [
      {
        role: "Banking Transformation Principal",
        company: "Akinola Advisory",
        period: "2024 – Present",
        location: "Lagos, Nigeria",
        highlight: "Advises West African commercial banks on mobile channel reliability and cloud core migration.",
      },
      {
        role: "VP, Digital Banking",
        company: "Access Bank Digital Lab",
        period: "2018 – 2024",
        location: "Lagos, Nigeria",
        highlight: "Grew active mobile banking users from 2.8M to 8.4M while defending deposits against neobanks.",
      },
      {
        role: "Head of E-Channels",
        company: "First City Monument Bank",
        period: "2013 – 2018",
        location: "Lagos, Nigeria",
        highlight: "Managed card issuance, ATM uptime, and agency banking integrations.",
      },
    ],
    whyMatch: {
      recommendation:
        "High-value incumbent banking voice to directly answer how traditional banks are responding to fintech competition.",
      uncertaintyNote:
        "Perspective leans toward Tier-1 bank strategy; confirm willingness to share candid operational trade-offs.",
      criteriaBreakdown: [
        {
          criterion: "Incumbent banking strategy",
          strength: "strong",
          summary: "Executive ownership of digital P&L inside a major Nigerian bank.",
          verifiedEvidence: ["Former VP, Digital Banking in Lagos with 14 years tenure."],
          aiInferred: ["Directly faced deposit flight and transaction migration to neobanks."],
          missingOrUnverified: [],
        },
        {
          criterion: "Nigerian market knowledge",
          strength: "strong",
          summary: "Entire 14-year banking career spent in Lagos retail and digital banking.",
          verifiedEvidence: ["Continuous leadership across two major Nigerian commercial banks."],
          aiInferred: [],
          missingOrUnverified: [],
        },
      ],
    },
    researchRelevance:
      "Directly addresses how traditional Nigerian banks are defending retail deposits, pricing USSD, and modernizing legacy cores.",
    informationGaps: [
      "Direct experience building consumer acquisition inside an asset-light neobank",
    ],
    defaultScreeningQuestions: [
      "Where did legacy core banking architecture limit your speed when competing with fintech wallets?",
      "How did your digital banking unit measure customer churn to neobanks versus multi-homing?",
    ],
    projectIds: ["proj-nigeria-banking"],
  },
  {
    id: "exp-chinedu-eze",
    name: "Chinedu Eze",
    title: "SME Banking Product Lead",
    company: "Kuda Microfinance Bank (Alumni)",
    previousCompany: "Carbon",
    location: "Lagos, Nigeria",
    country: "Nigeria",
    yearsExperience: 8,
    industries: ["Fintech", "Banking", "Digital payments"],
    skills: ["Neobanking", "SME Onboarding", "Microfinance Licensing", "Transfer Reliability", "Growth Product"],
    matchScore: 88,
    matchLabel: "Strong match",
    oneLineSummary:
      "Built SME onboarding, free-transfer unit economics, and customer support automation at leading Nigerian neobanks.",
    bio: "Chinedu Eze led SME product verticals at a prominent Nigerian microfinance neobank after managing consumer wallet growth at a digital lender. He focuses on activation funnels, KYC drop-off recovery, and trust signals for digitally native small businesses.",
    careerHistory: [
      {
        role: "Head of SME Product",
        company: "Kuda Microfinance Bank",
        period: "2022 – 2025",
        location: "Lagos, Nigeria",
        highlight: "Designed tiered business account verification and instant dispute resolution flows.",
      },
      {
        role: "Product Manager, Consumer Wallets",
        company: "Carbon",
        period: "2018 – 2022",
        location: "Lagos, Nigeria",
        highlight: "Managed debit card issuance and peer-to-peer transfer reliability.",
      },
    ],
    whyMatch: {
      recommendation:
        "Strong operator match for user-level adoption funnels, KYC friction, and neobank trust mechanics.",
      uncertaintyNote:
        "Primarily urban digital-first customer base; less direct exposure to cash-heavy rural segments.",
      criteriaBreakdown: [
        {
          criterion: "Neobank & SME adoption",
          strength: "strong",
          summary: "Direct ownership of SME business onboarding at a leading Nigerian neobank.",
          verifiedEvidence: ["Led SME product at a CBN-licensed microfinance neobank (2022–2025)."],
          aiInferred: ["Has granular insight into digital KYC completion rates."],
          missingOrUnverified: [],
        },
        {
          criterion: "Rural / offline adoption",
          strength: "partial",
          summary: "App-first customer base skews urban and smartphone-enabled.",
          verifiedEvidence: ["Career focused on smartphone app experiences."],
          aiInferred: [],
          missingOrUnverified: ["Experience with USSD-only or agent-assisted rural users."],
        },
      ],
    },
    researchRelevance:
      "Strong tactical insights on neobank onboarding conversion, customer trust after failed transfers, and SME feature prioritization.",
    informationGaps: [
      "Offline agent distribution and feature-phone (USSD) economics",
    ],
    defaultScreeningQuestions: [
      "What single product change most improved SME onboarding completion after stricter KYC rules took effect?",
      "How do customers decide when to keep balances in a neobank versus sweeping funds back to a Tier-1 bank?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-emerging-lending"],
  },
  {
    id: "exp-ngozi-okonkwo",
    name: "Ngozi Okonkwo",
    title: "Mobile Money Distribution Strategist",
    company: "MTN MoMo PSB (Former)",
    previousCompany: "Airtel Mobile Commerce",
    location: "Lagos, Nigeria",
    country: "Nigeria",
    yearsExperience: 10,
    industries: ["Digital payments", "Financial services", "Telecom Fintech"],
    skills: ["Mobile Money", "PSB Operations", "Agent Liquidity", "Telco Distribution", "Cash-In Cash-Out"],
    matchScore: 87,
    matchLabel: "Strong match",
    oneLineSummary:
      "Scaled telco-led mobile money agent networks and CICO liquidity across Nigeria's Payment Service Bank ecosystem.",
    bio: "Ngozi Okonkwo brings 10 years in West African telco mobile money, specializing in Payment Service Bank rollout in Nigeria. She understands why Nigeria's mobile money trajectory differs sharply from East Africa and how telco wallets compete with bank-led agent networks.",
    careerHistory: [
      {
        role: "Senior Strategy Lead, Distribution",
        company: "MTN MoMo PSB",
        period: "2022 – 2025",
        location: "Lagos, Nigeria",
        highlight: "Expanded rural and peri-urban agent liquidity partnerships across 28 Nigerian states.",
      },
      {
        role: "Mobile Money Operations Manager",
        company: "Airtel Africa",
        period: "2016 – 2022",
        location: "Lagos / Accra",
        highlight: "Managed merchant QR and airtime-to-wallet conversion campaigns.",
      },
    ],
    whyMatch: {
      recommendation:
        "Directly answers the research question on the role mobile money and telco PSBs play in Nigeria.",
      uncertaintyNote:
        "Telco-centric perspective; pair with bank-led agent operators for balanced view.",
      criteriaBreakdown: [
        {
          criterion: "Mobile money & PSB expertise",
          strength: "strong",
          summary: "Direct leadership inside Nigeria's largest telco Payment Service Bank.",
          verifiedEvidence: ["Led distribution strategy at MTN MoMo PSB (2022–2025)."],
          aiInferred: ["Can compare Nigerian PSB constraints with Ghana/East Africa mobile money."],
          missingOrUnverified: [],
        },
        {
          criterion: "Nigerian market knowledge",
          strength: "strong",
          summary: "Extensive nationwide distribution footprint across 28 states.",
          verifiedEvidence: ["Lagos-based role managing multi-state agent networks."],
          aiInferred: [],
          missingOrUnverified: [],
        },
      ],
    },
    researchRelevance:
      "Essential for answering how telco-led mobile money competes with bank apps and independent POS agents in Nigeria.",
    informationGaps: [
      "Enterprise B2B treasury and commercial banking workflows",
    ],
    defaultScreeningQuestions: [
      "Why have telco PSBs in Nigeria grown differently from mobile money operators in Ghana or Kenya?",
      "What determines whether an agent prioritizes PSB cash-in/cash-out over competing fintech POS terminals?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-african-fintech"],
  },
  {
    id: "exp-amina-yusuf",
    name: "Amina Yusuf",
    title: "Agency Banking Operations Director",
    company: "FirstMonie / OPay (Former)",
    previousCompany: "First Bank Nigeria",
    location: "Kano, Nigeria",
    country: "Nigeria",
    yearsExperience: 10,
    industries: ["Banking", "Financial services", "Digital payments"],
    skills: ["Agency Banking", "POS Fleet Management", "Northern Nigeria Distribution", "Cash Liquidity", "Merchant Acquisition"],
    matchScore: 86,
    matchLabel: "Strong match",
    oneLineSummary:
      "Managed 45,000+ banking agents across Northern Nigeria for both a Tier-1 bank agency network and a hyper-growth fintech.",
    bio: "Based in Kano, Amina Yusuf brings rare regional visibility outside Lagos. She built agent onboarding and float-financing workflows for a Tier-1 bank before scaling merchant POS adoption in northern commercial hubs.",
    careerHistory: [
      {
        role: "Regional Operations Director, North",
        company: "OPay",
        period: "2021 – 2024",
        location: "Kano, Nigeria",
        highlight: "Directed merchant POS rollout and agent liquidity support across 11 northern states.",
      },
      {
        role: "Regional Agency Banking Manager",
        company: "First Bank Nigeria (FirstMonie)",
        period: "2016 – 2021",
        location: "Kano, Nigeria",
        highlight: "Expanded semi-urban cash-in/cash-out agent points and local language customer education.",
      },
    ],
    whyMatch: {
      recommendation:
        "Critical regional counterweight to Lagos-centric experts; brings ground truth on Northern Nigeria adoption.",
      uncertaintyNote:
        "Operations and distribution heavy rather than software product architecture.",
      criteriaBreakdown: [
        {
          criterion: "Financial inclusion & agency banking",
          strength: "strong",
          summary: "Hands-on leadership of both bank-led and fintech-led agent networks in Northern Nigeria.",
          verifiedEvidence: ["10 years managing agency banking in Kano and 11 northern states."],
          aiInferred: ["Deep insight into cultural trust, cash preference, and agent economics."],
          missingOrUnverified: [],
        },
        {
          criterion: "Digital banking product design",
          strength: "good",
          summary: "Deep field feedback loop with product teams, though not a software PM.",
          verifiedEvidence: ["Managed operational rollout of POS and agent mobile apps."],
          aiInferred: [],
          missingOrUnverified: ["Direct ownership of API or core payments engineering."],
        },
      ],
    },
    researchRelevance:
      "Provides indispensable perspective on non-Lagos adoption, agent float economics, and how physical agents bridge digital trust.",
    informationGaps: [
      "Backend payments infrastructure and card-scheme settlement economics",
    ],
    defaultScreeningQuestions: [
      "How did merchant trust in fintech POS terminals differ between Kano commercial markets and peri-urban towns?",
      "What caused agents to switch from bank-branded terminals to fintech aggregators?",
    ],
    projectIds: ["proj-nigeria-banking"],
  },
  {
    id: "exp-grace-nwosu",
    name: "Grace Nwosu",
    title: "Payments Infrastructure Specialist",
    company: "NIBSS Integration Advisory · InterSwitch (Alumni)",
    previousCompany: "InterSwitch Group",
    location: "Accra, Ghana",
    country: "Ghana",
    yearsExperience: 9,
    industries: ["Digital payments", "Fintech", "Financial services"],
    skills: ["Payment Switching", "NIP Settlement", "ISO 8583", "Card Rails", "Uptime Engineering"],
    matchScore: 84,
    matchLabel: "Strong match",
    oneLineSummary:
      "Architected high-volume payment switching, bank-to-fintech API rails, and settlement reconciliation across Nigeria and Ghana.",
    bio: "Grace Nwosu spent seven years in Lagos engineering transaction switching and instant-payment integrations before relocating to Accra to lead West African clearing infrastructure projects. She explains the technical realities behind failed transfers, settlement delays, and downtime.",
    careerHistory: [
      {
        role: "Lead Payments Infrastructure Architect",
        company: "PanAfrica Clearing Labs",
        period: "2023 – Present",
        location: "Accra, Ghana",
        highlight: "Designs redundant multi-bank routing and instant settlement rails for West African PSPs.",
      },
      {
        role: "Principal Switching Engineer",
        company: "InterSwitch Group",
        period: "2017 – 2023",
        location: "Lagos, Nigeria",
        highlight: "Maintained high-throughput bank switching and instant transfer routing during peak cashless surges.",
      },
    ],
    whyMatch: {
      recommendation:
        "Ideal technical specialist if the research explores infrastructure bottlenecks behind adoption and customer trust.",
      uncertaintyNote:
        "Currently in Ghana; direct Nigerian switching experience dates up to 2023 (though still advising Nigerian PSPs).",
      criteriaBreakdown: [
        {
          criterion: "Payments infrastructure",
          strength: "strong",
          summary: "Deep technical mastery of Nigerian switching and instant payment rails.",
          verifiedEvidence: ["6 years at InterSwitch Lagos managing switching infrastructure."],
          aiInferred: ["Can diagnose technical causes of transaction failure and reversal friction."],
          missingOrUnverified: [],
        },
        {
          criterion: "Nigerian market currency",
          strength: "good",
          summary: "Relocated to Accra in 2023; continues consulting for Nigerian PSPs.",
          verifiedEvidence: ["Lagos tenure 2017–2023; current West Africa regional scope."],
          aiInferred: [],
          missingOrUnverified: ["Day-to-day domestic operations inside a Nigerian commercial bank."],
        },
      ],
    },
    researchRelevance:
      "Explains how transaction reliability, bank downtime, and reversal latency directly shape consumer trust in digital banking.",
    informationGaps: [
      "Consumer marketing and retail branch strategy",
    ],
    defaultScreeningQuestions: [
      "During peak transaction spikes, which part of the Nigerian instant transfer stack is most prone to latency or false declines?",
      "How have fintechs engineered multi-bank routing to outperform single-bank apps on reliability?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-african-fintech"],
  },
  {
    id: "exp-folake-ogunleye",
    name: "Folake Ogunleye",
    title: "Retail Banking Transformation Lead",
    company: "GTBank Digital (Alumni) · WestCoast Consulting",
    previousCompany: "Guaranty Trust Bank",
    location: "Lagos, Nigeria",
    country: "Nigeria",
    yearsExperience: 12,
    industries: ["Banking", "Financial services"],
    skills: ["Retail Deposits", "Customer Experience", "Branch-to-Digital Migration", "Mobile UX", "Mass Affluent Banking"],
    matchScore: 83,
    matchLabel: "Strong match",
    oneLineSummary:
      "Directed retail digital migration and mobile banking UX at a leading Nigerian commercial bank for 12 years.",
    bio: "Folake Ogunleye spearheaded branch-to-mobile migration programmes in Lagos, studying why salaried and small-business customers keep primary salary accounts with Tier-1 banks while routing daily spend through fintechs.",
    careerHistory: [
      {
        role: "Partner, Banking Experience",
        company: "WestCoast Consulting",
        period: "2024 – Present",
        location: "Lagos, Nigeria",
        highlight: "Conducts digital onboarding benchmarks across top 8 Nigerian retail banks.",
      },
      {
        role: "Head of Retail Digital Adoption",
        company: "Guaranty Trust Bank",
        period: "2014 – 2024",
        location: "Lagos, Nigeria",
        highlight: "Led mobile app feature adoption and USSD-to-app migration initiatives.",
      },
    ],
    whyMatch: {
      recommendation:
        "Strong voice on customer multi-homing behavior between Tier-1 Nigerian banks and digital challengers.",
      uncertaintyNote:
        "Stronger on urban salaried and SME segments than informal micro-merchants.",
      criteriaBreakdown: [
        {
          criterion: "Nigerian banking & adoption",
          strength: "strong",
          summary: "12 years inside Lagos retail banking leadership and benchmarking.",
          verifiedEvidence: ["10 years at Guaranty Trust Bank leading digital adoption."],
          aiInferred: ["Clear view of multi-homing patterns across bank and fintech apps."],
          missingOrUnverified: [],
        },
        {
          criterion: "Fintech startup operations",
          strength: "partial",
          summary: "Observed fintechs as competitors and benchmark subjects rather than internal operator.",
          verifiedEvidence: ["Work history exclusively in commercial banking and consulting."],
          aiInferred: [],
          missingOrUnverified: ["Internal fintech growth unit economics."],
        },
      ],
    },
    researchRelevance:
      "Clarifies why Nigerian consumers split wallets between trusted commercial banks and faster fintech apps.",
    informationGaps: [
      "Direct internal product experience inside a venture-backed fintech",
    ],
    defaultScreeningQuestions: [
      "In your recent benchmarks, where do Tier-1 Nigerian banking apps still fall short of fintech UX?",
      "What triggers a retail customer to move primary salary inflows versus keeping a secondary fintech wallet?",
    ],
    projectIds: ["proj-nigeria-banking"],
  },
  {
    id: "exp-zainab-lawal",
    name: "Zainab Lawal",
    title: "Merchant Acquiring & POS Lead",
    company: "PalmPay",
    previousCompany: "Interswitch PayDirect",
    location: "Lagos, Nigeria",
    country: "Nigeria",
    yearsExperience: 7,
    industries: ["Fintech", "Digital payments", "Financial services"],
    skills: ["Merchant Acquiring", "POS Distribution", "QR & Pay-by-Transfer", "SMB Pricing", "Dispute Resolution"],
    matchScore: 81,
    matchLabel: "Strong match",
    oneLineSummary:
      "Drives merchant POS acquisition, pay-by-transfer tools, and dispute workflows for Nigerian micro and small businesses.",
    bio: "Zainab Lawal leads merchant acquiring strategy in Lagos, focusing on open-market retailers, pharmacies, and food vendors adopting instant bank-transfer confirmation tools and smart POS terminals.",
    careerHistory: [
      {
        role: "Lead, Merchant Acquiring",
        company: "PalmPay",
        period: "2022 – Present",
        location: "Lagos, Nigeria",
        highlight: "Scaled merchant soundbox and instant transfer alert adoption across open markets.",
      },
      {
        role: "Merchant Operations Specialist",
        company: "Interswitch PayDirect",
        period: "2019 – 2022",
        location: "Lagos, Nigeria",
        highlight: "Managed POS terminal logistics and settlement exception handling.",
      },
    ],
    whyMatch: {
      recommendation:
        "Current hands-on operator specifically matching the small business owner focus in your brief.",
      uncertaintyNote:
        "Currently employed at an active fintech; verify compliance/conflict policy before scheduling.",
      criteriaBreakdown: [
        {
          criterion: "SME merchant adoption",
          strength: "strong",
          summary: "Currently manages merchant acquiring specifically for Nigerian small businesses.",
          verifiedEvidence: ["Active Merchant Acquiring Lead in Lagos (2022–Present)."],
          aiInferred: ["Current 2025–2026 ground-level visibility into merchant pricing sensitivity."],
          missingOrUnverified: [],
        },
        {
          criterion: "Seniority threshold",
          strength: "good",
          summary: "7 years total experience (exceeds 5-year floor); operational/mid-senior leadership.",
          verifiedEvidence: ["7 years documented industry experience."],
          aiInferred: [],
          missingOrUnverified: ["Compliance clearance required as an active operator."],
        },
      ],
    },
    researchRelevance:
      "Fresh, current insight on how Nigerian small businesses adopt pay-by-transfer alerts and POS terminals today.",
    informationGaps: [
      "Employer compliance / NDA restrictions on current commercial metrics",
    ],
    defaultScreeningQuestions: [
      "Can you confirm whether your advisory participation complies with your current employment guidelines?",
      "What made instant transfer alerts more attractive than card POS terminals for micro-merchants?",
    ],
    projectIds: ["proj-nigeria-banking"],
  },
  {
    id: "exp-ibrahim-danjuma",
    name: "Ibrahim Danjuma",
    title: "Regulatory & Compliance Advisor",
    company: "Nigerian Fintech Association (Advisory) · LexPay",
    previousCompany: "PwC West Africa Financial Advisory",
    location: "Abuja, Nigeria",
    country: "Nigeria",
    yearsExperience: 10,
    industries: ["Financial services", "Banking", "Fintech", "Regulatory Compliance"],
    skills: ["CBN Licensing", "AML/CFT", "Tiered KYC", "Open Banking Standards", "Consumer Protection"],
    matchScore: 79,
    matchLabel: "Good match",
    oneLineSummary:
      "Advises Nigerian fintechs and commercial banks on CBN licensing, KYC compliance, and open banking regulation.",
    bio: "Ibrahim Danjuma is a regulatory strategist in Abuja helping digital banks and payment startups navigate Central Bank of Nigeria circulars, BVN/NIN linkage mandates, and capital requirements.",
    careerHistory: [
      {
        role: "Director of Regulatory Strategy",
        company: "LexPay Advisory",
        period: "2021 – Present",
        location: "Abuja, Nigeria",
        highlight: "Guides fintechs through PSSP, MMO, and Microfinance Bank compliance audits.",
      },
      {
        role: "Manager, Financial Services Risk",
        company: "PwC West Africa",
        period: "2016 – 2021",
        location: "Lagos / Abuja, Nigeria",
        highlight: "Audited AML controls and digital onboarding risk frameworks for Nigerian Tier-1 banks.",
      },
    ],
    whyMatch: {
      recommendation:
        "Strong compliance and policy perspective; best included if regulatory friction is a core hypothesis.",
      uncertaintyNote:
        "Focused on legal/regulatory frameworks rather than consumer UX or commercial growth.",
      criteriaBreakdown: [
        {
          criterion: "Nigerian regulatory context",
          strength: "strong",
          summary: "Deep expertise in CBN licensing tiers and KYC mandates.",
          verifiedEvidence: ["10 years advising Nigerian banks and fintechs on CBN compliance."],
          aiInferred: ["Can explain how regulatory shifts slowed or reshaped onboarding in 2024–2026."],
          missingOrUnverified: [],
        },
        {
          criterion: "Commercial product growth",
          strength: "partial",
          summary: "Risk and compliance lens rather than product or growth ownership.",
          verifiedEvidence: ["Risk and regulatory advisory background."],
          aiInferred: [],
          missingOrUnverified: ["Direct customer acquisition or monetization ownership."],
        },
      ],
    },
    researchRelevance:
      "Clarifies how CBN licensing categories, KYC tightening, and open banking rules affect competitive dynamics.",
    informationGaps: [
      "Direct consumer UX or merchant sales execution",
    ],
    defaultScreeningQuestions: [
      "Which recent CBN circulars had the largest impact on fintech onboarding velocity?",
      "How realistic is Nigeria's open banking timeline for driving SME credit and account switching?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-african-fintech"],
  },
  {
    id: "exp-kofi-mensah",
    name: "Kofi Mensah",
    title: "Cross-Border Remittance Architect",
    company: "Zeepay",
    previousCompany: "MTN Ghana MobileMoney",
    location: "Accra, Ghana",
    country: "Ghana",
    yearsExperience: 8,
    industries: ["Fintech", "Digital payments", "Mobile Money"],
    skills: ["Cross-Border Rails", "Mobile Money Interoperability", "FX Liquidity", "Telco Wallets"],
    matchScore: 76,
    matchLabel: "Good match",
    oneLineSummary:
      "Built mobile money interoperability and Ghana-to-Nigeria remittance settlement rails across West Africa.",
    bio: "Kofi Mensah specializes in West African mobile money interoperability and cross-border wallet settlement. While anchored in Ghana, his work includes comparative analysis of Ghana's telco-led mobile money success versus Nigeria's bank-centric model.",
    careerHistory: [
      {
        role: "Head of Remittance Rails",
        company: "Zeepay",
        period: "2021 – Present",
        location: "Accra, Ghana",
        highlight: "Connects international MTOs to West African mobile wallets and Nigerian bank accounts.",
      },
      {
        role: "Technical Product Lead",
        company: "MTN Ghana MobileMoney",
        period: "2018 – 2021",
        location: "Accra, Ghana",
        highlight: "Implemented GhIPSS mobile money interoperability APIs.",
      },
    ],
    whyMatch: {
      recommendation:
        "Useful comparative West African voice for contrasting Ghana's mobile money adoption with Nigeria's trajectory.",
      uncertaintyNote:
        "Primary domestic depth is Ghana rather than Nigeria; treat as a comparative benchmark expert.",
      criteriaBreakdown: [
        {
          criterion: "Mobile money & digital payments",
          strength: "strong",
          summary: "Extensive hands-on experience in West African mobile money interoperability.",
          verifiedEvidence: ["8 years in mobile money and cross-border payment rails."],
          aiInferred: [],
          missingOrUnverified: [],
        },
        {
          criterion: "Nigerian market knowledge",
          strength: "partial",
          summary: "Works on Nigeria payout corridors from Accra, not domestic Nigerian retail banking.",
          verifiedEvidence: ["Location: Accra, Ghana; corridor integration experience."],
          aiInferred: ["Useful for cross-market comparison with Ghana."],
          missingOrUnverified: ["Direct domestic Nigerian retail or agency banking tenure."],
        },
      ],
    },
    researchRelevance:
      "Valuable benchmark perspective on why mobile money scaled faster in Ghana than in Nigeria.",
    informationGaps: [
      "Direct Nigerian domestic retail banking or CBN supervisory experience",
    ],
    defaultScreeningQuestions: [
      "From a West African operator's perspective, what regulatory choice most differentiated Ghana's mobile money growth from Nigeria's?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-african-fintech"],
  },
  {
    id: "exp-babatunde-olaniyi",
    name: "Babatunde Olaniyi",
    title: "Consumer Credit & Scoring Lead",
    company: "FairMoney (Alumni) · KrediLab",
    previousCompany: "FairMoney",
    location: "Lagos, Nigeria",
    country: "Nigeria",
    yearsExperience: 7,
    industries: ["Fintech", "Financial services", "Consumer Lending"],
    skills: ["Alternative Credit Scoring", "Digital Lending", "Underwriting", "Collections", "Mobile Telemetry"],
    matchScore: 74,
    matchLabel: "Good match",
    oneLineSummary:
      "Led alternative credit underwriting and digital nano-loan monetization for Nigerian smartphone banking users.",
    bio: "Babatunde Olaniyi built credit scoring and repayment engines for Nigerian digital banks, demonstrating how credit access acts as a wedge for digital banking adoption among salaried workers and micro-retailers.",
    careerHistory: [
      {
        role: "Co-founder & Credit Architect",
        company: "KrediLab",
        period: "2024 – Present",
        location: "Lagos, Nigeria",
        highlight: "Provides cashflow underwriting APIs for Nigerian MFBs and SME lenders.",
      },
      {
        role: "Head of Credit Risk & Scoring",
        company: "FairMoney",
        period: "2020 – 2024",
        location: "Lagos, Nigeria",
        highlight: "Scaled automated mobile lending and deposit cross-sell across Nigeria.",
      },
    ],
    whyMatch: {
      recommendation:
        "Strong match if credit-led customer acquisition is part of your digital banking thesis.",
      uncertaintyNote:
        "Narrower focus on lending risk than broad payment infrastructure or financial inclusion policy.",
      criteriaBreakdown: [
        {
          criterion: "Nigerian digital banking",
          strength: "strong",
          summary: "7 years in Lagos digital lending and neobank monetization.",
          verifiedEvidence: ["Led credit risk at a major Nigerian digital bank (2020–2024)."],
          aiInferred: ["Understands how credit pulls unbanked/underbanked users into digital apps."],
          missingOrUnverified: [],
        },
        {
          criterion: "Payments & SME acquiring",
          strength: "partial",
          summary: "Credit underwriting specialist rather than core payments PM.",
          verifiedEvidence: ["Credit risk & underwriting career focus."],
          aiInferred: [],
          missingOrUnverified: ["Direct POS or payment-gateway product management."],
        },
      ],
    },
    researchRelevance:
      "Explains how digital credit acts as an adoption hook and retention driver for Nigerian neobanks.",
    informationGaps: [
      "Direct POS acquiring and payment switching infrastructure experience",
    ],
    defaultScreeningQuestions: [
      "How effectively does instant nano-credit convert users into habitual digital banking depositors in Nigeria?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-emerging-lending"],
  },
  {
    id: "exp-samuel-boateng",
    name: "Samuel Boateng",
    title: "Core Banking Systems Architect",
    company: "Temenos West Africa Partner",
    previousCompany: "Infosys Finacle",
    location: "Nairobi / Lagos",
    country: "Kenya",
    yearsExperience: 11,
    industries: ["Banking", "Enterprise Software"],
    skills: ["Core Banking Migration", "Cloud Banking", "ISO 20022", "API Gateways"],
    matchScore: 64,
    matchLabel: "Partial match",
    oneLineSummary:
      "Implements core banking upgrades for commercial banks across East and West Africa, including Nigerian Tier-2 banks.",
    bio: "Samuel Boateng leads core banking system implementations for African commercial banks. His expertise is deeply technical and back-office oriented, giving context on why incumbent banks struggle to modernize legacy infrastructure.",
    careerHistory: [
      {
        role: "Principal Core Banking Architect",
        company: "Temenos Regional Partner",
        period: "2020 – Present",
        location: "Nairobi / Lagos",
        highlight: "Delivered core banking migrations for 4 West African commercial banks.",
      },
      {
        role: "Senior Implementation Consultant",
        company: "Infosys Finacle",
        period: "2015 – 2020",
        location: "Accra / Lagos",
        highlight: "Led ledger and channel gateway integrations.",
      },
    ],
    whyMatch: {
      recommendation:
        "Partial match. Strong on legacy bank technical debt, but lacks consumer/SME adoption and fintech GTM experience.",
      uncertaintyNote:
        "Split geography across East and West Africa; verify depth of recent Nigerian projects.",
      criteriaBreakdown: [
        {
          criterion: "Banking technology",
          strength: "strong",
          summary: "Deep enterprise core banking architecture experience.",
          verifiedEvidence: ["11 years implementing Temenos and Finacle core systems."],
          aiInferred: [],
          missingOrUnverified: [],
        },
        {
          criterion: "Digital adoption & fintech GTM",
          strength: "gap",
          summary: "Limited exposure to consumer adoption psychology or fintech distribution.",
          verifiedEvidence: ["Career centered on enterprise IT implementation."],
          aiInferred: [],
          missingOrUnverified: ["Direct product growth, SME banking, or inclusion metrics."],
        },
      ],
    },
    researchRelevance:
      "Useful only if the study drills deeply into why Nigerian banks face slow core-system upgrades.",
    informationGaps: [
      "Direct consumer/SME adoption research",
      "Fintech product or agency network leadership",
    ],
    defaultScreeningQuestions: [
      "Which core banking bottlenecks most directly cause failed digital transfers at Nigerian Tier-1 and Tier-2 banks?",
    ],
    projectIds: ["proj-nigeria-banking", "proj-african-fintech"],
  },
];

export const SEED_PROJECTS: ResearchProject[] = [
  {
    id: "proj-nigeria-banking",
    title: "Digital Banking Adoption in Nigeria",
    briefPrompt:
      "I want to understand digital banking adoption in Nigeria, particularly among small business owners and professionals working in payments.",
    description:
      "Exploring adoption drivers, SME payment workflows, legacy bank vs. fintech dynamics, and mobile money's role across Nigeria.",
    status: "needs_attention",
    progress: 78,
    discoveredCount: 38,
    shortlistedCount: 8,
    updatedAt: "14 mins ago",
    createdAt: "2026-12-10T09:15:00Z",
    criteria: {
      objective:
        "Understand the adoption, challenges and future opportunities of digital banking in Nigeria, with particular focus on small business owners and payment operators.",
      geography: "Nigeria",
      industries: ["Financial services", "Banking", "Fintech", "Digital payments"],
      targetProfiles: [
        "Former Heads of Digital Banking",
        "Payments Product Managers",
        "Financial Inclusion Specialists",
        "Fintech Founders",
        "Banking Technology Consultants",
      ],
      experienceRequirements: [
        "At least 5 years of relevant experience.",
        "Direct exposure to the Nigerian market.",
        "Familiarity with digital financial products.",
      ],
      minYearsExperience: 5,
      exclusionCriteria: [
        "Purely academic researchers without operational or policy exposure",
        "Current direct competitors under active NDA conflict",
      ],
      researchQuestions: [
        "What drives digital banking adoption?",
        "What prevents customers from adopting digital financial services?",
        "How are traditional banks competing with fintech companies?",
        "What role does mobile money play?",
      ],
      aiGenerated: true,
      lastReviewedAt: "2026-12-10T09:22:00Z",
    },
    workflowSteps: [
      { ...DEFAULT_WORKFLOW_STEPS[0], status: "completed", detail: "Extracted 4 research questions & SME focus" },
      { ...DEFAULT_WORKFLOW_STEPS[1], status: "completed", detail: "Locked 5 target profiles across Nigeria" },
      { ...DEFAULT_WORKFLOW_STEPS[2], status: "completed", detail: "38 profiles retrieved, 14 passed initial screen" },
      {
        ...DEFAULT_WORKFLOW_STEPS[3],
        status: "needs_attention",
        detail: "Awaiting human clarification on financial inclusion weighting",
      },
      { ...DEFAULT_WORKFLOW_STEPS[4], status: "pending", detail: "Preliminary top-14 scores computed" },
      { ...DEFAULT_WORKFLOW_STEPS[5], status: "pending", detail: "Outreach drafts queued for review" },
    ],
    activityLog: [
      {
        id: "act-1",
        timestamp: "09:16:04",
        stepNumber: "01",
        message: "Analysing the research objective...",
        detail: "Parsed geography (Nigeria), primary segment (SMEs & payment practitioners), and competitive scope.",
        kind: "info",
      },
      {
        id: "act-2",
        timestamp: "09:17:19",
        stepNumber: "02",
        message: "Identified four relevant industry segments.",
        detail: "Financial services, Banking, Fintech, and Digital payments.",
        kind: "info",
      },
      {
        id: "act-3",
        timestamp: "09:19:42",
        stepNumber: "03",
        message: "Searching for professionals with digital payments experience.",
        detail: "Queried Lagos, Abuja, Kano, and diaspora West African payment operators.",
        kind: "discovery",
      },
      {
        id: "act-4",
        timestamp: "09:21:11",
        stepNumber: "03",
        message: "Found 38 potential matches; narrowed to 14 structured profiles.",
        detail: "Filtered out 24 profiles below 5-year threshold or lacking direct Nigerian market exposure.",
        kind: "discovery",
      },
      {
        id: "act-5",
        timestamp: "09:23:05",
        stepNumber: "04",
        message: "Evaluating candidates against the confirmed criteria.",
        detail: "12 experts meet the strongest relevance criteria (score >= 74%).",
        kind: "evaluation",
      },
      {
        id: "act-6",
        timestamp: "09:24:30",
        stepNumber: "04",
        message: "Ambiguity detected in financial inclusion weighting — human input requested.",
        detail: "Several strong SME payments candidates lack rural financial inclusion mandates.",
        kind: "warning",
      },
    ],
    clarification: {
      id: "clar-nigeria-inclusion",
      prompt:
        "Your brief mentions financial inclusion. Should we prioritise experts who have worked directly on financial inclusion programmes, or include broader digital banking experience?",
      context:
        "6 of the top 14 candidates (such as David Okafor and Chinedu Eze) have deep commercial payments and SME adoption expertise, but limited documented rural inclusion work.",
      options: [
        {
          id: "balanced",
          label: "Balance both (Recommended)",
          description:
            "Keep commercial SME payment leaders alongside dedicated inclusion specialists like Emmanuel Bello and Amina Yusuf.",
        },
        {
          id: "strict_inclusion",
          label: "Prioritise direct financial inclusion",
          description:
            "Boost candidates with explicit CBN policy, PSB, or rural agent-banking programmes and flag others as partial matches.",
        },
        {
          id: "broad_digital",
          label: "Focus on broader digital banking & SMEs",
          description:
            "Weight commercial fintech, SME acquiring, and Tier-1 digital banking transformation higher.",
        },
      ],
      resolved: false,
    },
    expertIds: SEED_EXPERTS.filter((e) => e.projectIds.includes("proj-nigeria-banking")).map((e) => e.id),
    findingsSummary: [
      "SME adoption is driven primarily by instant transfer confirmation tools and faster dispute resolution rather than lower fees alone.",
      "Multi-homing is widespread: customers keep salary/reserve balances at Tier-1 banks while executing daily transactions on fintech apps.",
      "Telco Payment Service Banks (PSBs) face different regulatory and agent-liquidity dynamics compared with East African mobile money.",
    ],
  },
  {
    id: "proj-ai-healthcare",
    title: "The Future of AI in Healthcare",
    briefPrompt:
      "Assess clinical workflow adoption of generative AI triage and diagnostic decision support across hospital networks in Europe and North America.",
    description:
      "Evaluating hospital CIO procurement criteria, clinical validation standards, and physician trust in AI-assisted triage.",
    status: "running",
    progress: 54,
    discoveredCount: 41,
    shortlistedCount: 10,
    updatedAt: "2 hours ago",
    createdAt: "2026-12-08T14:00:00Z",
    criteria: {
      objective:
        "Understand clinical deployment barriers, regulatory validation, and ROI benchmarks for AI decision-support in hospital networks.",
      geography: "United States & United Kingdom",
      industries: ["Healthcare IT", "Clinical Operations", "Medical AI", "Health Systems"],
      targetProfiles: [
        "Chief Medical Information Officers",
        "Hospital Digital Transformation Directors",
        "Clinical AI Safety Leads",
        "Health-Tech Regulatory Advisors",
      ],
      experienceRequirements: [
        "At least 7 years in clinical operations or health-system technology.",
        "Direct involvement in EHR or clinical AI procurement.",
      ],
      minYearsExperience: 7,
      exclusionCriteria: ["Early-stage vendors without hospital deployment experience"],
      researchQuestions: [
        "Which clinical workflows show measurable time savings without increasing alert fatigue?",
        "How do hospital governance committees evaluate liability and hallucination risk?",
        "What reimbursement models accelerate adoption?",
      ],
      aiGenerated: true,
      lastReviewedAt: "2026-12-08T14:20:00Z",
    },
    workflowSteps: [
      { ...DEFAULT_WORKFLOW_STEPS[0], status: "completed" },
      { ...DEFAULT_WORKFLOW_STEPS[1], status: "completed" },
      { ...DEFAULT_WORKFLOW_STEPS[2], status: "completed", detail: "41 clinical leaders identified" },
      { ...DEFAULT_WORKFLOW_STEPS[3], status: "in_progress", detail: "Verifying hospital EHR rollout credentials" },
      { ...DEFAULT_WORKFLOW_STEPS[4], status: "pending" },
      { ...DEFAULT_WORKFLOW_STEPS[5], status: "pending" },
    ],
    activityLog: [
      {
        id: "hc-1",
        timestamp: "14:05:12",
        stepNumber: "01",
        message: "Analysing research objective for clinical AI procurement.",
        kind: "info",
      },
      {
        id: "hc-2",
        timestamp: "14:09:45",
        stepNumber: "03",
        message: "Identified 41 hospital IT and CMIO candidates across US and NHS trusts.",
        kind: "discovery",
      },
      {
        id: "hc-3",
        timestamp: "14:12:30",
        stepNumber: "04",
        message: "Cross-referencing FDA SaMD and NHS DTAC governance familiarity.",
        kind: "evaluation",
      },
    ],
    expertIds: [],
  },
  {
    id: "proj-african-fintech",
    title: "African Fintech Infrastructure",
    briefPrompt:
      "Map payment switching, cross-border settlement liquidity, and API banking infrastructure bottlenecks across Nigeria, Ghana, and Kenya.",
    description:
      "Deep dive into interbank switching reliability, pan-African treasury settlement, and B2B payment APIs.",
    status: "completed",
    progress: 100,
    discoveredCount: 29,
    shortlistedCount: 9,
    updatedAt: "Yesterday",
    createdAt: "2026-12-04T11:30:00Z",
    criteria: {
      objective:
        "Evaluate pan-African payment switching resilience, FX settlement friction, and open banking infrastructure readiness.",
      geography: "West & East Africa (Nigeria, Ghana, Kenya)",
      industries: ["Fintech", "Digital payments", "Banking Infrastructure"],
      targetProfiles: [
        "Payments Infrastructure Architects",
        "Cross-Border Settlement Leads",
        "Switching & Clearing Engineers",
        "Banking API Product Directors",
      ],
      experienceRequirements: [
        "At least 6 years building or operating payment rails.",
        "Multi-country African settlement exposure.",
      ],
      minYearsExperience: 6,
      exclusionCriteria: ["Consumer-only marketing roles without rails knowledge"],
      researchQuestions: [
        "Where do cross-border B2B settlements lose the most basis points?",
        "How do multi-rail routers mitigate single-switch downtime?",
        "What is the realistic path to pan-African instant payment interoperability?",
      ],
      aiGenerated: true,
      lastReviewedAt: "2026-12-04T11:45:00Z",
    },
    workflowSteps: DEFAULT_WORKFLOW_STEPS.map((s) => ({
      ...s,
      status: "completed" as const,
      detail: "Completed",
    })),
    activityLog: [
      {
        id: "af-1",
        timestamp: "11:31:00",
        stepNumber: "01",
        message: "Structured pan-African payment rails brief.",
        kind: "info",
      },
      {
        id: "af-2",
        timestamp: "11:35:40",
        stepNumber: "05",
        message: "Ranked 29 candidates; 9 shortlisted with outreach approved.",
        kind: "approval",
      },
    ],
    expertIds: ["exp-david-okafor", "exp-sarah-adeyemi", "exp-grace-nwosu", "exp-ngozi-okonkwo", "exp-ibrahim-danjuma", "exp-kofi-mensah", "exp-samuel-boateng"],
  },
  {
    id: "proj-emerging-lending",
    title: "Consumer Lending in Emerging Markets",
    briefPrompt:
      "Examine unit economics, alternative underwriting data, and collections compliance in digital consumer lending across emerging markets.",
    description:
      "Benchmarking default-rate mitigation, telco/wallet data scoring, and ethical digital collections.",
    status: "completed",
    progress: 100,
    discoveredCount: 20,
    shortlistedCount: 5,
    updatedAt: "3 days ago",
    createdAt: "2026-12-01T08:45:00Z",
    criteria: {
      objective:
        "Assess sustainable unit economics and regulatory boundaries in mobile consumer lending across emerging markets.",
      geography: "Sub-Saharan Africa & Southeast Asia",
      industries: ["Consumer Lending", "Fintech", "Financial services"],
      targetProfiles: [
        "Chief Risk Officers",
        "Credit Underwriting Leads",
        "Digital Lending Founders",
      ],
      experienceRequirements: [
        "5+ years in retail credit risk or digital underwriting.",
      ],
      minYearsExperience: 5,
      exclusionCriteria: ["Unlicensed predatory lending operators"],
      researchQuestions: [
        "Which alternative data signals remain predictive after initial borrower seasoning?",
        "How do regulators enforce ethical collections without breaking recovery rates?",
      ],
      aiGenerated: true,
      lastReviewedAt: "2026-12-01T09:00:00Z",
    },
    workflowSteps: DEFAULT_WORKFLOW_STEPS.map((s) => ({
      ...s,
      status: "completed" as const,
      detail: "Completed",
    })),
    activityLog: [
      {
        id: "el-1",
        timestamp: "08:46:12",
        stepNumber: "01",
        message: "Analysed consumer lending risk brief.",
        kind: "info",
      },
      {
        id: "el-2",
        timestamp: "08:52:19",
        stepNumber: "06",
        message: "Completed evaluation of 20 candidates; 5 shortlisted.",
        kind: "approval",
      },
    ],
    expertIds: ["exp-emmanuel-bello", "exp-chinedu-eze", "exp-babatunde-olaniyi"],
  },
];

export const SEED_SHORTLIST: ShortlistEntry[] = [
  {
    id: "sl-1",
    projectId: "proj-nigeria-banking",
    expertId: "exp-david-okafor",
    addedAt: "2026-12-10T10:05:00Z",
    screeningStatus: "approved_for_outreach",
    notes: "Top priority for SME payments & bank-vs-fintech perspective. Verify rural inclusion exposure in call.",
    screeningQuestions: [
      "In your work on USSD and mobile channels, what drove adoption outside major urban commercial centres?",
      "Where do Tier-1 Nigerian banks still hold trust advantages over fintech wallets for small business owners?",
      "Have you worked directly on any CBN-backed financial inclusion or Tier-1 KYC onboarding initiatives?",
    ],
  },
  {
    id: "sl-2",
    projectId: "proj-nigeria-banking",
    expertId: "exp-emmanuel-bello",
    addedAt: "2026-12-10T10:12:00Z",
    screeningStatus: "approved_for_outreach",
    notes: "Anchor policy & financial inclusion specialist. Essential counterbalance to Lagos fintech operators.",
    screeningQuestions: [
      "Which identity or regulatory friction points currently cause the highest drop-off in Tier-1 digital account opening?",
      "How has Payment Service Bank licensing changed adoption compared with traditional bank agent networks?",
      "What recent field studies have you led in the past 18 months?",
    ],
  },
  {
    id: "sl-3",
    projectId: "proj-nigeria-banking",
    expertId: "exp-sarah-adeyemi",
    addedAt: "2026-12-10T10:25:00Z",
    screeningStatus: "questions_ready",
    notes: "Great depth on Moniepoint SME business banking; confirm recency on 2025–2026 domestic dynamics.",
    screeningQuestions: [
      "What specific product pain points caused small business owners to switch from Tier-1 banks to fintech business accounts?",
      "How much of your current role involves domestic Nigerian payment rails versus UK-Nigeria corridors?",
    ],
  },
  {
    id: "sl-4",
    projectId: "proj-nigeria-banking",
    expertId: "exp-tunde-akinola",
    addedAt: "2026-12-10T10:32:00Z",
    screeningStatus: "approved_for_outreach",
    notes: "Candid Tier-1 digital banking VP voice. Good pair with Chinedu Eze.",
    screeningQuestions: [
      "Where did legacy core banking architecture limit your speed when competing with fintech wallets?",
      "How did your digital banking unit measure customer churn to neobanks versus multi-homing?",
    ],
  },
  {
    id: "sl-5",
    projectId: "proj-nigeria-banking",
    expertId: "exp-ngozi-okonkwo",
    addedAt: "2026-12-10T10:40:00Z",
    screeningStatus: "to_screen",
    notes: "Directly covers telco PSB and mobile money question in the brief.",
    screeningQuestions: [
      "Why have telco PSBs in Nigeria grown differently from mobile money operators in Ghana or Kenya?",
      "What determines whether an agent prioritizes PSB cash-in/cash-out over competing fintech POS terminals?",
    ],
  },
  {
    id: "sl-6",
    projectId: "proj-nigeria-banking",
    expertId: "exp-amina-yusuf",
    addedAt: "2026-12-10T10:48:00Z",
    screeningStatus: "questions_ready",
    notes: "Crucial Northern Nigeria agency banking lens.",
    screeningQuestions: [
      "How did merchant trust in fintech POS terminals differ between Kano commercial markets and peri-urban towns?",
      "What caused agents to switch from bank-branded terminals to fintech aggregators?",
    ],
  },
];

export const SEED_OUTREACH_DRAFTS: OutreachDraft[] = [
  {
    id: "out-1",
    projectId: "proj-nigeria-banking",
    expertId: "exp-david-okafor",
    subject: "Invitation to share insights on digital banking in Nigeria",
    body: `Hello David,

I'm reaching out as part of a research project exploring digital banking adoption and the evolving payments landscape in Nigeria.

Given your experience in digital payments and financial services across both commercial banking and merchant acquiring, we'd be interested in hearing your perspective on the opportunities and challenges shaping the industry—particularly around small business adoption.

Would you be available for a 45-minute confidential consultation next week?`,
    tone: "professional",
    status: "ready_for_review",
    updatedAt: "18 mins ago",
    aiGenerated: true,
    rationale: "References David's dual bank + fintech payments background while opening room to verify financial inclusion exposure.",
  },
  {
    id: "out-2",
    projectId: "proj-nigeria-banking",
    expertId: "exp-emmanuel-bello",
    subject: "Research consultation: Digital banking & financial inclusion in Nigeria",
    body: `Hello Emmanuel,

We are conducting an advisory research study examining how digital banking and Payment Service Banks are evolving across Nigeria, with a focus on real-world adoption barriers.

Your work on Nigeria's financial inclusion frameworks and multi-state field diagnostics stands out as directly relevant to understanding KYC friction and last-mile trust.

Would you be open to a brief 45-minute conversation at your convenience?`,
    tone: "professional",
    status: "ready_for_review",
    updatedAt: "24 mins ago",
    aiGenerated: true,
    rationale: "Tailored to Emmanuel's policy and field research expertise without overstating commercial fintech focus.",
  },
  {
    id: "out-3",
    projectId: "proj-nigeria-banking",
    expertId: "exp-sarah-adeyemi",
    subject: "Perspective on SME digital banking adoption in Nigeria",
    body: `Hello Sarah,

I'm leading a research study looking at how small business owners in Nigeria adopt digital banking tools and what drives switching between traditional banks and fintechs.

Given your product leadership on SME business banking in Lagos, your perspective on merchant onboarding and product trust would be tremendously valuable.

Might you have 45 minutes for an exploratory conversation over the coming days?`,
    tone: "friendly",
    status: "ready_for_review",
    updatedAt: "35 mins ago",
    aiGenerated: true,
    rationale: "Focuses on Sarah's Lagos SME product leadership rather than only her current diaspora remit.",
  },
  {
    id: "out-4",
    projectId: "proj-nigeria-banking",
    expertId: "exp-tunde-akinola",
    subject: "Expert perspective: How Nigerian banks compete in digital banking",
    body: `Hello Tunde,

We are conducting a structured industry study on digital banking adoption in Nigeria, examining both fintech growth and how incumbent commercial banks are responding.

Having led digital banking transformation at scale in Lagos, your insights into mobile channel retention and legacy modernization would add essential balance to our research.

Would you be available for a confidential 45-minute interview next week?`,
    tone: "formal",
    status: "approved",
    updatedAt: "1 hour ago",
    aiGenerated: true,
    rationale: "Reviewed and approved by Alex Morgan for outreach batch #1.",
  },
  {
    id: "out-5",
    projectId: "proj-nigeria-banking",
    expertId: "exp-ngozi-okonkwo",
    subject: "Mobile money & PSB adoption dynamics in Nigeria",
    body: `Hello Ngozi,

We are researching the evolving role of mobile money and Payment Service Banks in accelerating digital financial adoption in Nigeria.

Given your operational leadership across telco mobile money distribution, we would value your perspective on agent liquidity and consumer adoption outside traditional bank branches.

Could we schedule a 45-minute conversation at a time that suits you?`,
    tone: "professional",
    status: "ready_for_review",
    updatedAt: "1 hour ago",
    aiGenerated: true,
    rationale: "Highlights telco PSB distribution angle directly tied to research question #4.",
  },
  {
    id: "out-6",
    projectId: "proj-nigeria-banking",
    expertId: "exp-amina-yusuf",
    subject: "Agency banking and merchant adoption across Northern Nigeria",
    body: `Hello Amina,

As part of an ongoing study on digital banking adoption in Nigeria, we want to ensure our research captures perspectives beyond Lagos—specifically around agency banking and merchant trust in Northern Nigeria.

Your leadership managing large-scale agent and POS operations in Kano aligns closely with this focus.

Would you be open to sharing your perspective in a 45-minute consultation?`,
    tone: "professional",
    status: "ready_for_review",
    updatedAt: "2 hours ago",
    aiGenerated: true,
    rationale: "Emphasizes Amina's unique Northern Nigeria agency banking perspective.",
  },
  {
    id: "out-7",
    projectId: "proj-african-fintech",
    expertId: "exp-grace-nwosu",
    subject: "West African payment switching & settlement resilience",
    body: `Hello Grace,

We are wrapping up an infrastructure benchmarking study on West African payment switching and cross-border API settlement.

Your engineering leadership across Nigerian and Ghanaian clearing rails would be invaluable to validate our technical findings.

Would you have 30–45 minutes next week for a focused conversation?`,
    tone: "concise",
    status: "ready_for_review",
    updatedAt: "Yesterday",
    aiGenerated: true,
    rationale: "Generated for African Fintech Infrastructure shortlist.",
  },
];

export const SEED_RECENT_ACTIVITY: WorkspaceActivityEvent[] = [
  {
    id: "ev-1",
    projectId: "proj-nigeria-banking",
    projectTitle: "Digital Banking Adoption in Nigeria",
    type: "criteria_updated",
    title: "Research criteria updated",
    description: "Added exclusion for purely academic researchers and confirmed 5+ years Nigerian market threshold.",
    timestamp: "14 mins ago",
  },
  {
    id: "ev-2",
    projectId: "proj-nigeria-banking",
    projectTitle: "Digital Banking Adoption in Nigeria",
    type: "experts_discovered",
    title: "New experts discovered",
    description: "Evaluated 38 candidate profiles; 14 structured expert profiles ranked with evidence gaps mapped.",
    timestamp: "22 mins ago",
  },
  {
    id: "ev-3",
    projectId: "proj-nigeria-banking",
    projectTitle: "Digital Banking Adoption in Nigeria",
    type: "experts_shortlisted",
    title: "Three experts shortlisted",
    description: "Added David Okafor, Emmanuel Bello, and Sarah Adeyemi to Nigeria Banking shortlist.",
    timestamp: "40 mins ago",
  },
  {
    id: "ev-4",
    projectId: "proj-nigeria-banking",
    projectTitle: "Digital Banking Adoption in Nigeria",
    type: "outreach_generated",
    title: "Outreach draft generated",
    description: "Prepared 6 personalised invitation drafts awaiting human review and approval.",
    timestamp: "1 hour ago",
  },
  {
    id: "ev-5",
    projectId: "proj-ai-healthcare",
    projectTitle: "The Future of AI in Healthcare",
    type: "brief_completed",
    title: "Research brief completed",
    description: "Structured criteria confirmed for US & UK hospital AI clinical workflow study.",
    timestamp: "2 hours ago",
  },
];

export const DEFAULT_SETTINGS: ScoutSettings = {
  profile: {
    name: "Alex Morgan",
    role: "Principal Research Consultant",
    organization: "Meridian Strategy Partners",
    email: "alex.morgan@meridian-research.io",
    initials: "AM",
  },
  workspace: {
    defaultView: "overview",
    timezone: "Europe/London (GMT+1)",
    showDemoDisclaimer: true,
  },
  ai: {
    researchDepth: "balanced",
    matchingStrictness: "balanced",
    askClarificationOnAmbiguity: true,
    requireHumanReview: true,
    activeProvider: "gemini",
    providers: DEFAULT_PROVIDERS_STATE,
  },
  notifications: {
    workflowCompleted: true,
    clarificationNeeded: true,
    outreachReadyForReview: true,
  },
};

export const DEMO_OVERVIEW_BASELINE = {
  // Ensures initial seeded dashboard shows exact requested figures (04, 128, 32, 06)
  // while adapting dynamically as the user adds projects, shortlists, or approves outreach!
  activeProjects: 4,
  expertsDiscovered: 128,
  expertsShortlisted: 32,
  outreachAwaitingApproval: 6,
};
