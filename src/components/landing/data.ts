export interface StudyCandidate {
  id: string;
  initials: string;
  avatar?: string;
  name: string;
  role: string;
  score: number;
  verified: string[];
  gaps: string[];
  summary: string;
  outreachConcise: string;
  outreachConsultative: string;
}

export interface StudyPreset {
  id: string;
  label: string;
  slug: string;
  regionTag: string;
  prompt: string;
  latency: string;
  criteriaCount: number;
  clarifyQuestion: string;
  clarifyRecommended: string;
  clarifyAlternative: string;
  tags: { label: string; keep: boolean }[];
  candidates: StudyCandidate[];
}

export const STUDY_PRESETS: StudyPreset[] = [
  {
    id: "nigeria-sme",
    label: "Nigeria SME Payments",
    slug: "scout.ai/studies/nigeria-sme-payments",
    regionTag: "Lagos · Abuja",
    prompt:
      "We want to understand digital banking adoption in Nigeria, particularly among SME merchants and payment rail operators.",
    latency: "0.8s",
    criteriaCount: 4,
    clarifyQuestion:
      "Should Scout prioritize rural agent-network operators or urban SME fintech product leads?",
    clarifyRecommended: "Balance both (60 / 40)",
    clarifyAlternative: "Rural financial inclusion only",
    tags: [
      { label: "SME Payment Rails", keep: true },
      { label: "Nigeria / West Africa", keep: true },
      { label: "CBN Agent Banking", keep: true },
      { label: "POS Acquiring", keep: true },
      { label: "Retail Crypto Trading", keep: false },
    ],
    candidates: [
      {
        id: "eb",
        initials: "EB",
        avatar: "/images/avatar-emmanuel.jpg",
        name: "Emmanuel Bello",
        role: "Financial Inclusion Consultant · Abuja",
        score: 96,
        verified: ["CBN agent-banking policy", "12 yrs rural & SME distribution"],
        gaps: ["Confirm 2025 fintech advisory scope"],
        summary:
          "Led multi-state agent network rollouts across northern and central Nigeria; deep regulatory and liquidity context.",
        outreachConcise:
          "Hi Emmanuel, I'm leading a brief study on Nigerian SME digital banking adoption. Given your CBN agent-banking policy work, would you be open to a 30-minute paid call this week?",
        outreachConsultative:
          "Hi Emmanuel, our team is benchmarking merchant payment onboarding and agent-network economics across Nigeria. Your multi-state distribution background stood out—would you share 30 minutes at your convenience?",
      },
      {
        id: "do",
        initials: "DO",
        avatar: "/images/avatar-david.jpg",
        name: "David Okafor",
        role: "Former Head of Digital Payments · Lagos",
        score: 92,
        verified: ["11 yrs Nigerian SME payment rails", "POS & merchant acquiring scale"],
        gaps: ["Verify direct rural inclusion mandate"],
        summary:
          "Built merchant onboarding and instant settlement rails serving 180k+ Nigerian SMEs.",
        outreachConcise:
          "Hi David, we're researching SME digital banking adoption in Nigeria. Given your 11 years building Nigerian SME payment rails, would you be open to a 30-minute expert call?",
        outreachConsultative:
          "Hi David, we're examining merchant settlement reliability and POS acquiring economics in Nigeria. Your background scaling SME payment rails is directly relevant—would love a 30-minute perspective call.",
      },
      {
        id: "sa",
        initials: "SA",
        avatar: "/images/avatar-sarah.jpg",
        name: "Sarah Adeyemi",
        role: "Fintech Product Director · London / Lagos",
        score: 91,
        verified: ["Moniepoint SME wallet growth", "Cross-border merchant UX"],
        gaps: ["Check recent post-2024 field interviews"],
        summary:
          "Directed SME digital banking product adoption and activation funnels across West Africa.",
        outreachConcise:
          "Hi Sarah, we're studying SME wallet adoption across West Africa. Given your Moniepoint SME wallet growth experience, could we book a 30-minute consultation?",
        outreachConsultative:
          "Hi Sarah, our research group is analyzing merchant activation and SME wallet retention in Nigeria. Your product leadership in West African merchant UX makes you a strong fit for a 30-minute call.",
      },
    ],
  },
  {
    id: "eu-storage",
    label: "EU Grid-Scale Storage",
    slug: "scout.ai/studies/eu-grid-storage",
    regionTag: "Berlin · Rotterdam",
    prompt:
      "Find utility-scale BESS interconnection engineers and merchant power traders operating in Germany and Benelux.",
    latency: "0.9s",
    criteriaCount: 5,
    clarifyQuestion:
      "Focus on TSO grid-connection permitting engineers or ancillary market revenue traders?",
    clarifyRecommended: "Both (Permitting + Trading)",
    clarifyAlternative: "TSO grid permitting only",
    tags: [
      { label: "Utility-Scale BESS", keep: true },
      { label: "Germany / Benelux", keep: true },
      { label: "FCR / aFRR Markets", keep: true },
      { label: "TSO Interconnection", keep: true },
      { label: "Residential Solar", keep: false },
    ],
    candidates: [
      {
        id: "lk",
        initials: "LK",
        name: "Lukas Klein",
        role: "Director of Grid Integration · Berlin",
        score: 95,
        verified: ["50Hertz & Amprion queue filings", "420 MW BESS commissioning"],
        gaps: ["Confirm 2026 TenneT NL pipeline"],
        summary:
          "Oversaw high-voltage substation interconnections and grid-forming inverter approvals across northern Germany.",
        outreachConcise:
          "Hi Lukas, I'm researching EU utility-scale BESS interconnection timelines. Given your 420 MW commissioning track record, would you be open to a 30-minute call?",
        outreachConsultative:
          "Hi Lukas, our energy team is evaluating TSO queue bottlenecks across Germany and Benelux. Your 50Hertz and Amprion interconnection experience would be invaluable for a brief 30-minute discussion.",
      },
      {
        id: "sv",
        initials: "SV",
        name: "Sofie Vermeer",
        role: "Head of Flexibility Trading · Rotterdam",
        score: 93,
        verified: ["EPEX & TenneT aFRR bidding", "Co-located storage optimization"],
        gaps: ["Verify battery degradation PPA clauses"],
        summary:
          "Runs algorithmic dispatch for 300+ MWh grid batteries across Dutch and German balancing markets.",
        outreachConcise:
          "Hi Sofie, we're studying European BESS ancillary revenue stacking. Given your TenneT aFRR trading background, are you available for a 30-minute call?",
        outreachConsultative:
          "Hi Sofie, we're benchmarking ancillary market saturation and co-located storage dispatch in Benelux. Your EPEX and TenneT trading experience stood out—would you join a 30-minute call?",
      },
      {
        id: "mh",
        initials: "MH",
        name: "Martin Huber",
        role: "BESS Project Finance Lead · Munich",
        score: 89,
        verified: ["Merchant tail-risk underwriting", "Tolling agreement structuring"],
        gaps: ["Check recent non-recourse debt terms"],
        summary:
          "Structured €600M+ in European battery project debt and floor-price tolling contracts.",
        outreachConcise:
          "Hi Martin, we're researching EU grid-storage bankability. Given your BESS tolling work in Munich, could we schedule a 30-minute consultation?",
        outreachConsultative:
          "Hi Martin, our infrastructure team is assessing merchant tail-risk underwriting for European BESS. Your experience structuring floor-price tolling agreements makes you an ideal fit for a brief call.",
      },
    ],
  },
  {
    id: "us-oncology",
    label: "US Community Oncology",
    slug: "scout.ai/studies/us-community-oncology",
    regionTag: "US · Multi-State",
    prompt:
      "Identify medical directors and pharmacy ops leads evaluating bispecific antibodies in US community oncology clinics.",
    latency: "0.7s",
    criteriaCount: 4,
    clarifyQuestion:
      "Should Scout weight independent regional practices or large MSO-affiliated networks higher?",
    clarifyRecommended: "Independent + MSO mix",
    clarifyAlternative: "Independent practices only",
    tags: [
      { label: "Community Oncology", keep: true },
      { label: "Bispecific Protocols", keep: true },
      { label: "CRS Monitoring Ops", keep: true },
      { label: "340B / Buy-and-Bill", keep: true },
      { label: "Academic Phase I Only", keep: false },
    ],
    candidates: [
      {
        id: "rp",
        initials: "RP",
        name: "Dr. Rachel Patel",
        role: "Chief Medical Officer · Texas Oncology Group",
        score: 97,
        verified: ["Outpatient step-up dosing rollout", "14-clinic CRS escalation SOP"],
        gaps: ["Confirm payer prior-auth turnaround"],
        summary:
          "Built outpatient bispecific administration protocols across 14 community clinics without hospital admission.",
        outreachConcise:
          "Hi Dr. Patel, I'm leading a study on outpatient bispecific workflows in community oncology. Given your 14-clinic CRS protocol rollout, would you be open to a 30-minute call?",
        outreachConsultative:
          "Hi Dr. Patel, our healthcare team is studying how community clinics operationalize outpatient step-up dosing for bispecifics. Your multi-clinic SOP leadership stood out—could we arrange a 30-minute call?",
      },
      {
        id: "dc",
        initials: "DC",
        name: "Daniel Cho, PharmD",
        role: "VP Pharmacy Operations · Midwest Care",
        score: 92,
        verified: ["Buy-and-bill reimbursement ops", "Specialty infusion formulary"],
        gaps: ["Verify recent 2025 commercial mix"],
        summary:
          "Manages oncology drug purchasing, payer authorizations, and infusion chair scheduling across 9 regional sites.",
        outreachConcise:
          "Hi Daniel, we're researching oncology infusion economics and bispecific adoption. Given your buy-and-bill ops background, are you open to a 30-minute call?",
        outreachConsultative:
          "Hi Daniel, we're evaluating formulary onboarding and reimbursement friction for novel biologics in community clinics. Your pharmacy ops leadership across 9 sites makes you a strong fit for a 30-minute call.",
      },
      {
        id: "km",
        initials: "KM",
        name: "Karen Morales, RN",
        role: "Director of Infusion Nursing · Florida",
        score: 90,
        verified: ["Outpatient triage & telemetry", "REMS compliance workflows"],
        gaps: ["Confirm after-hours hospital handoff"],
        summary:
          "Designed nurse triage and 24-hour remote monitoring workflows for community clinic biologics.",
        outreachConcise:
          "Hi Karen, we're studying outpatient nursing workflows for bispecific therapies. Given your REMS compliance leadership, would you be open to a 30-minute consultation?",
        outreachConsultative:
          "Hi Karen, our clinical ops study looks at nurse triage and telemetry handoffs in community oncology. Your experience designing outpatient monitoring workflows would be very valuable on a 30-minute call.",
      },
    ],
  },
];
