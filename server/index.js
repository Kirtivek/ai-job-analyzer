const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 8000;
const MINIMUM_CHARACTERS = 60;

const modes = {
  before: {
    headline: "Your resume can be strengthened for this role.",
  },
};

const termCatalog = [
  { key: "react", label: "React", words: ["react"] },
  { key: "javascript", label: "JavaScript", words: ["javascript", "js"] },
  { key: "typescript", label: "TypeScript", words: ["typescript", "ts"] },
  { key: "accessibility", label: "Accessibility", words: ["accessibility", "a11y", "wcag"] },
  { key: "api", label: "API integration", words: ["api", "apis", "rest", "graphql"] },
  { key: "performance", label: "Performance optimization", words: ["performance", "speed", "latency", "load"] },
  { key: "dashboard", label: "Dashboards / analytics", words: ["dashboard", "dashboards", "analytics"] },
  { key: "product", label: "Product partnership", words: ["product", "stakeholder", "design", "designer"] },
  { key: "testing", label: "Testing", words: ["testing", "test", "jest", "vitest", "cypress"] },
  { key: "backend", label: "Backend collaboration", words: ["backend", "node", "express", "database"] },
  { key: "responsive", label: "Responsive UI", words: ["responsive", "mobile", "css"] },
  { key: "metrics", label: "Metrics and impact", words: ["metrics", "kpi", "conversion", "revenue", "users"] },
];

app.use(cors());
app.use(express.json({ limit: "2mb" }));

function getWordCount(value) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

function tokenize(value) {
  return value.toLowerCase().match(/[a-z][a-z0-9+#.-]*/g) ?? [];
}

function findTerms(value) {
  const words = new Set(tokenize(value));
  return termCatalog.filter((term) => term.words.some((word) => words.has(word)));
}

function hasImpact(value) {
  return /(\d+|%|improved|increased|reduced|saved|launched|shipped|grew|users|revenue|conversion)/i.test(
    value,
  );
}

function clampScore(value) {
  return Math.max(18, Math.min(96, Math.round(value)));
}

function createStrongerRewrite({ targetTitle, strongestTerms, missingLabels, impactReady }) {
  const focusTerms = [...strongestTerms, ...missingLabels].slice(0, 3);
  const focus = focusTerms.length ? focusTerms.join(", ") : "the target role requirements";
  const title = targetTitle || "target role";

  if (/sandwich|cashier|barista|server|retail|sales associate|customer service/i.test(title)) {
    return `Delivered customer-focused service by communicating clearly, following quality standards, and supporting accurate, reliable daily operations for ${title} roles.`;
  }

  if (/software|developer|engineer|frontend|backend|full stack|data|devops|api|dashboard/i.test(title)) {
    return (
      `Built and improved ${strongestTerms[0] ?? "software"} solutions aligned with ${focus}, ` +
      `${impactReady ? "showing measurable product impact" : "clarifying ownership, scope, and outcomes"} across technical and cross-functional work.`
    );
  }

  return `Supported ${title} priorities by applying ${focus}, clear ownership, reliable execution, and outcome-focused communication.`;
}

function encodeQuery(value) {
  return encodeURIComponent(value.trim().replace(/\s+/g, " "));
}

function slugifyJobQuery(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const knownRoleTitles = [
  "software developer",
  "software engineer",
  "frontend engineer",
  "front end developer",
  "frontend developer",
  "backend developer",
  "full stack developer",
  "web developer",
  "software testing",
  "software tester",
  "qa tester",
  "quality assurance analyst",
  "test engineer",
  "sandwich artist",
  "customer service representative",
  "sales associate",
  "cashier",
  "barista",
  "receptionist",
  "data analyst",
  "business analyst",
  "product manager",
  "project manager",
  "ui ux designer",
  "graphic designer",
  "digital marketing specialist",
  "marketing manager",
  "accountant",
  "teacher",
  "nurse",
  "administrative assistant",
  "warehouse associate",
  "delivery driver",
];

const roleTitleAliases = {
  "software testing": "Software Tester",
  "qa tester": "QA Tester",
  "quality assurance analyst": "Quality Assurance Analyst",
};

function toTitleCase(value) {
  return value
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word.length <= 3 && /^(ui|ux|api|ats|hr)$/i.test(word) ? word.toUpperCase() : `${word[0].toUpperCase()}${word.slice(1)}`))
    .join(" ");
}

function formatKnownRoleTitle(role) {
  return roleTitleAliases[role] ?? toTitleCase(role);
}

function cleanJobTitle(value) {
  const normalized = value
    .replace(/[“”]/g, "\"")
    .replace(/[*_`#>]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b(job|role|position|opening|vacancy|career|work)\b.*$/i, "")
    .replace(/\b(to join|at|with|for|in)\b.*$/i, "")
    .replace(
      /^(an?|the|a highly|highly|detail[-\s]oriented|analytical|energetic|motivated|passionate|customer[-\s]focused|experienced|senior|junior|entry[-\s]level)\s+(?:and\s+)?/i,
      "",
    )
    .trim();

  const knownRole = knownRoleTitles.find((role) => new RegExp(`\\b${role.replace(/\s+/g, "\\s+")}\\b`, "i").test(normalized));
  if (knownRole) return formatKnownRoleTitle(knownRole);

  return toTitleCase(normalized.split(/\s+/).slice(0, 5).join(" "));
}

function inferJobTitle(jobDescription, skills = []) {
  const normalizedDescription = jobDescription.replace(/\s+/g, " ").trim();
  const knownRole = knownRoleTitles.find((role) => new RegExp(`\\b${role.replace(/\s+/g, "\\s+")}\\b`, "i").test(normalizedDescription));
  if (knownRole) return formatKnownRoleTitle(knownRole);

  const titlePatterns = [
    /(?:job title|role|position)\s*[:-]\s*([^\n.]+)/i,
    /(?:i\s+want|i\s+need|searching\s+for|looking\s+for|find|apply(?:ing)?\s+for)\s+(?:an?\s+)?(.+?)(?:\s+(?:job|role|position|work|opening|career)\b|[.!?]|$)/i,
    /(?:hiring|seeking|looking for)\s+(?:an?\s+)?(.+?)(?:\s+(?:to join|at|with|for|in)\b|[.!?]|$)/i,
    /\b([A-Z][A-Za-z0-9/+.-]+(?:\s+[A-Z][A-Za-z0-9/+.-]+){1,5})\b/,
  ];

  for (const pattern of titlePatterns) {
    const match = jobDescription.match(pattern);
    if (match?.[1]) {
      const title = cleanJobTitle(match[1]);
      if (title.length > 2) return title.slice(0, 72);
    }
  }

  if (skills.includes("React") || skills.includes("JavaScript") || skills.includes("TypeScript")) {
    return "Frontend Engineer";
  }

  if (skills.includes("Backend collaboration") || skills.includes("API integration")) {
    return "Software Engineer";
  }

  if (skills.includes("Product partnership")) {
    return "Product Specialist";
  }

  return "Professional Role";
}

function inferLocation(jobDescription, targetLocation, workPreferences) {
  if (targetLocation.trim()) return targetLocation.trim();

  const locationMatch = jobDescription.match(/(?:location|based in|office)\s*[:-]\s*([^\n.]+)/i);
  if (locationMatch?.[1]) return locationMatch[1].trim().slice(0, 80);

  return /remote/i.test(`${jobDescription} ${workPreferences}`) ? "Remote" : "";
}

function extractCompanyNames(jobDescription) {
  const candidates = [];
  const patterns = [
    /(?:company|employer|organization)\s*[:-]\s*([A-Z][A-Za-z0-9&.,\s-]{2,48})/g,
    /\bAbout\s+([A-Z][A-Za-z0-9&.,\s-]{2,48})/g,
    /\bat\s+([A-Z][A-Za-z0-9&.,\s-]{2,48})\s+(?:we|is|are|,)/g,
  ];

  patterns.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(jobDescription)) !== null) {
      const company = match[1].replace(/\s+(is|are|we|team).*$/i, "").trim();
      if (company.length > 1 && company.length < 50) {
        candidates.push(company);
      }
    }
  });

  return [...new Set(candidates)].slice(0, 3);
}

function hasValidJobUrl(job) {
  try {
    const url = new URL(job.url);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function createJobRecommendations({ jobDescription = "", targetLocation = "", workPreferences = "" }) {
  const jobTerms = findTerms(jobDescription).map((term) => term.label);
  const skills = [...new Set(jobTerms)].slice(0, 7);
  const title = inferJobTitle(jobDescription, skills);
  const location = inferLocation(jobDescription, targetLocation, workPreferences);
  const remote = /remote/i.test(`${jobDescription} ${workPreferences} ${location}`);
  const companies = extractCompanyNames(jobDescription);
  const query = title || "career opportunity";
  const encodedQuery = encodeQuery(query);
  const encodedLocation = encodeQuery(location);
  const slugQuery = slugifyJobQuery(query);
  const techIntent = /software|developer|engineer|frontend|front end|backend|full stack|react|javascript|typescript|data|devops|api|dashboard/i.test(
    `${title} ${jobDescription}`,
  );
  const locationLabel = location ? ` in ${location}` : "";
  const reason = skills.length
    ? `Matches role keywords from the job description: ${skills.slice(0, 3).join(", ")}.`
    : `Uses the extracted role title "${title}" instead of the full job-description sentence.`;

  const links = [
    {
      platform: "LinkedIn",
      type: "Job board",
      title: `${title} openings${locationLabel}`,
      description: reason,
      url: `https://www.linkedin.com/jobs/search/?keywords=${encodedQuery}&location=${encodedLocation}`,
    },
    {
      platform: "Indeed",
      type: "Job board",
      title: `${title} listings${locationLabel}`,
      description: "Broad search across active postings and quick-apply roles.",
      url: `https://www.indeed.com/jobs?q=${encodedQuery}&l=${encodedLocation}`,
    },
    {
      platform: "Glassdoor",
      type: "Job board",
      title: `${title} roles with company context`,
      description: "Useful when compensation, reviews, and company context matter.",
      url: `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodedQuery}&locKeyword=${encodedLocation}`,
    },
    {
      platform: "ZipRecruiter",
      type: "Job board",
      title: `${title} fast-apply matches`,
      description: "Good for broad application volume and nearby roles.",
      url: `https://www.ziprecruiter.com/jobs-search?search=${encodedQuery}&location=${encodedLocation}`,
    },
    {
      platform: "SimplyHired",
      type: "Job board",
      title: `${title} broad-market listings`,
      description: "Reliable broad search for local and regional job listings.",
      url: `https://www.simplyhired.com/search?q=${encodedQuery}&l=${encodedLocation}`,
    },
    {
      platform: "Wellfound",
      type: "Startup board",
      title: `${title} startup roles`,
      description: "Useful for startup, SaaS, product, and technology companies.",
      url: `https://wellfound.com/jobs?keyword=${encodedQuery}&location=${encodedLocation}`,
    },
    {
      platform: "Monster",
      type: "Search",
      title: `${title} Monster listings`,
      description: "Uses a search-backed Monster query to avoid empty job-board pages.",
      url: `https://www.google.com/search?q=${encodeQuery(`${query} jobs ${location} site:monster.com/jobs`)}`,
    },
    {
      platform: "Google Jobs",
      type: "Search",
      title: `${title} aggregated openings`,
      description: "Searches across job boards, company pages, and application systems.",
      url: `https://www.google.com/search?q=${encodeQuery(`${query} jobs ${location}`)}`,
    },
  ];

  if (techIntent) {
    links.push(
      {
        platform: "Dice",
        type: "Search",
        title: `${title} technical listings`,
        description: "Search-backed technical job listings for engineering and data roles.",
        url: `https://www.google.com/search?q=${encodeQuery(`${query} ${location} site:dice.com/jobs`)}`,
      },
      {
        platform: "Built In",
        type: "Search",
        title: `${title} startup and tech-company roles`,
        description: "Search-backed startup and technology company listings.",
        url: `https://www.google.com/search?q=${encodeQuery(`${query} ${location} site:builtin.com/jobs`)}`,
      },
    );
  }

  if (remote) {
    links.push(
      {
        platform: "Remote OK",
        type: "Remote board",
        title: `Remote ${title} roles`,
        description: "Remote-first listings aligned with the user's preference.",
        url: `https://remoteok.com/remote-${slugQuery || "jobs"}-jobs`,
      },
      {
        platform: "We Work Remotely",
        type: "Remote board",
        title: `Remote ${title} applications`,
        description: "Remote roles from distributed teams and SaaS companies.",
        url: `https://weworkremotely.com/remote-jobs/search?term=${encodedQuery}`,
      },
    );
  }

  companies.forEach((company) => {
    links.push({
      platform: `${company} Careers`,
      type: "Company careers",
      title: `${title} roles at ${company}`,
      description: "Direct company-careers search inferred from the job description.",
      url: `https://www.google.com/search?q=${encodeQuery(`${company} careers ${title} ${location}`)}`,
    });
  });

  links.push({
    platform: "Greenhouse / Lever",
    type: "Company ATS",
    title: `${title} roles on company ATS pages`,
    description: "Searches common company application systems for direct postings.",
    url: `https://www.google.com/search?q=${encodeQuery(`(${query}) (site:greenhouse.io OR site:lever.co) ${location}`)}`,
  });

  return links
    .filter(hasValidJobUrl)
    .slice(0, 12)
    .map((job) => ({
      ...job,
      role: title,
      location: location || "Any location",
      availability: "Live search link",
    }));
}

function analyzeApplication({
  mode = "before",
  resume = "",
  resumeFileName = "",
  jobDescription = "",
  targetLocation = "",
  workPreferences = "",
}) {
  const selectedMode = modes[mode] ?? modes.before;
  const resumeTerms = findTerms(resume);
  const jobTerms = findTerms(jobDescription);
  const resumeTermKeys = new Set(resumeTerms.map((term) => term.key));
  const matchedTerms = jobTerms.filter((term) => resumeTermKeys.has(term.key));
  const missingTerms = jobTerms.filter((term) => !resumeTermKeys.has(term.key));
  const matchRatio = jobTerms.length ? matchedTerms.length / jobTerms.length : 0.45;
  const impactReady = hasImpact(resume);
  const hasSearchContext = Boolean(targetLocation.trim() || workPreferences.trim());
  const fitScore = clampScore(42 + matchRatio * 38 + (impactReady ? 9 : 0) + (hasSearchContext ? 4 : 0));
  const strongestTerms = matchedTerms.map((term) => term.label);
  const missingLabels = missingTerms.map((term) => term.label);
  const fallbackMissing = ["Recent measurable impact", "Exact role keywords", "Clear scope of ownership"];
  const gaps = (missingLabels.length ? missingLabels : fallbackMissing).slice(0, 5);
  const strengths = [
    ...strongestTerms.slice(0, 4),
    impactReady ? "Measurable achievement" : "",
    hasSearchContext ? "Useful search context" : "",
  ].filter(Boolean);

  const riskLevel = fitScore >= 78 ? "Low" : fitScore >= 55 ? "Medium" : "High";
  const contextSignal = {
    title: `${riskLevel} application risk signal`,
    confidence: riskLevel,
    detail:
      riskLevel === "Low"
        ? "The resume already shows several role signals. Keep improving scan speed and proof quality before applying."
        : riskLevel === "Medium"
          ? "The resume has usable evidence, but the match is not obvious enough in the first screen and strongest bullets."
          : "The resume does not yet make the target-role fit clear enough for a fast recruiter or ATS screen.",
  };

  const targetTitle = inferJobTitle(jobDescription, [...strongestTerms, ...missingLabels]);

  const report = {
    fitScore,
    targetTitle,
    headline: selectedMode.headline,
    verdict:
      fitScore >= 78
        ? "You look competitive for this role. The next improvement is making the strongest evidence faster to scan."
        : "You may be close, but the resume needs clearer proof that your experience matches the exact job language.",
    signals: [
      {
        title:
          missingTerms.length > matchedTerms.length
            ? "Important job signals are not obvious enough"
            : "Core role language is visible, but it can be sharper",
        confidence: missingTerms.length ? "High" : "Medium",
        detail: missingTerms.length
          ? `The job emphasizes ${missingLabels.slice(0, 3).join(", ")}, but those signals are weak or missing in the resume.`
          : "The resume contains several matching signals, but they should appear earlier and with stronger outcomes.",
      },
      {
        title: impactReady ? "Impact evidence is present" : "Impact evidence is too light",
        confidence: impactReady ? "Medium" : "High",
        detail: impactReady
          ? "You have measurable proof. Make sure every important bullet explains what changed because of your work."
          : "Recruiters need numbers or outcomes to compare candidates quickly. Add measurable results wherever possible.",
      },
      contextSignal,
    ],
    strengths: strengths.length ? strengths : ["Relevant experience", "Transferable skills", "Clearer story potential"],
    gaps,
    actions: [
      missingTerms.length
        ? `Add proof for ${missingLabels.slice(0, 2).join(" and ")} in your most recent experience.`
        : "Move your best matching keywords into the top summary and most recent role.",
      impactReady
        ? "Keep the metric, but add context: audience, scale, business reason, and result."
        : "Add at least two numbers: users, percent change, time saved, revenue, speed, or project size.",
      "Rewrite 3 bullets so each one mirrors a truthful phrase from the job description.",
      "Apply only after the first screen of the resume clearly matches the job requirements.",
    ],
    rewrite: createStrongerRewrite({ targetTitle, strongestTerms, missingLabels, impactReady }),
    matchedKeywords: strongestTerms,
    missingKeywords: gaps,
    sourceFile: resumeFileName,
    stats: {
      resumeWords: getWordCount(resume),
      jobWords: getWordCount(jobDescription),
      optionalContext: hasSearchContext,
      jobSignalsFound: jobTerms.length,
    },
  };

  return {
    ...report,
    jobRecommendations: createJobRecommendations({
      jobDescription,
      targetLocation,
      workPreferences,
    }),
  };
}

app.get("/", (req, res) => {
  res.send("Backend is running. Open the app at http://localhost:5173");
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/analyze", (req, res) => {
  const { resume = "", jobDescription = "" } = req.body;

  if (resume.trim().length < MINIMUM_CHARACTERS || jobDescription.trim().length < MINIMUM_CHARACTERS) {
    return res.status(400).json({
      error: "Resume and job description must each be at least 60 characters.",
    });
  }

  res.json({
    message: "Analysis completed",
    analysis: analyzeApplication(req.body),
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
