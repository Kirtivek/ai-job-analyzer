const MINIMUM_CHARACTERS = 60;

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

const knownRoleTitles = [
  "software developer",
  "software engineer",
  "frontend engineer",
  "front end developer",
  "frontend developer",
  "backend developer",
  "full stack developer",
  "web developer",
  "software tester",
  "qa tester",
  "quality assurance analyst",
  "sandwich artist",
  "customer service representative",
  "sales associate",
  "cashier",
  "barista",
  "data analyst",
  "business analyst",
  "product manager",
  "project manager",
  "ui ux designer",
  "digital marketing specialist",
];

function getWordCount(value = "") {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

function tokenize(value = "") {
  return value.toLowerCase().match(/[a-z][a-z0-9+#.-]*/g) ?? [];
}

function findTerms(value = "") {
  const words = new Set(tokenize(value));
  return termCatalog.filter((term) => term.words.some((word) => words.has(word)));
}

function hasImpact(value = "") {
  return /(\d+|%|improved|increased|reduced|saved|launched|shipped|grew|users|revenue|conversion)/i.test(value);
}

function clampScore(value) {
  return Math.max(18, Math.min(96, Math.round(value)));
}

function toTitleCase(value = "") {
  return value
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word.length <= 3 && /^(ui|ux|api|ats|hr|qa)$/i.test(word) ? word.toUpperCase() : `${word[0].toUpperCase()}${word.slice(1)}`))
    .join(" ");
}

function cleanJobTitle(value = "") {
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
  return knownRole ? toTitleCase(knownRole) : toTitleCase(normalized.split(/\s+/).slice(0, 5).join(" "));
}

function inferJobTitle(jobDescription = "", skills = []) {
  const normalizedDescription = jobDescription.replace(/\s+/g, " ").trim();
  const knownRole = knownRoleTitles.find((role) => new RegExp(`\\b${role.replace(/\s+/g, "\\s+")}\\b`, "i").test(normalizedDescription));
  if (knownRole) return toTitleCase(knownRole);

  const patterns = [
    /(?:job title|role|position)\s*[:-]\s*([^\n.]+)/i,
    /(?:i\s+want|i\s+need|searching\s+for|looking\s+for|find|apply(?:ing)?\s+for)\s+(?:an?\s+)?(.+?)(?:\s+(?:job|role|position|work|opening|career)\b|[.!?]|$)/i,
    /(?:hiring|seeking|looking for)\s+(?:an?\s+)?(.+?)(?:\s+(?:to join|at|with|for|in)\b|[.!?]|$)/i,
  ];

  for (const pattern of patterns) {
    const match = normalizedDescription.match(pattern);
    if (match?.[1]) return cleanJobTitle(match[1]).slice(0, 72);
  }

  if (skills.includes("React") || skills.includes("JavaScript") || skills.includes("TypeScript")) return "Frontend Engineer";
  if (skills.includes("Backend collaboration") || skills.includes("API integration")) return "Software Engineer";
  return "Professional Role";
}

function encodeQuery(value = "") {
  return encodeURIComponent(value.trim().replace(/\s+/g, " "));
}

function slugifyJobQuery(value = "") {
  return value.toLowerCase().replace(/[^a-z0-9+#.]+/g, "-").replace(/^-+|-+$/g, "");
}

function hasValidJobUrl(job) {
  try {
    const url = new URL(job.url);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function normalizeSelectedJobLocation(locationObject, fallbackLocation = "") {
  const displayName = String(locationObject?.displayName || fallbackLocation || "").trim();
  if (!displayName) return null;

  return {
    city: String(locationObject?.city || displayName.split(",")[0] || "").trim(),
    region: String(locationObject?.region || "").trim(),
    country: String(locationObject?.country || "").trim(),
    latitude: locationObject?.latitude ? String(locationObject.latitude) : "",
    longitude: locationObject?.longitude ? String(locationObject.longitude) : "",
    displayName,
  };
}

function createJobRecommendations({ jobDescription = "", targetLocation = "", targetLocationObject = null, workPreferences = "" }) {
  const skills = [...new Set(findTerms(jobDescription).map((term) => term.label))].slice(0, 7);
  const title = inferJobTitle(jobDescription, skills);
  const selectedLocation = normalizeSelectedJobLocation(targetLocationObject, targetLocation);
  const location = selectedLocation?.displayName || "";
  if (!location || !selectedLocation) return [];

  const encodedQuery = encodeQuery(title);
  const encodedLocation = encodeQuery(location);
  const locationLabel = location ? ` in ${location}` : "";
  const links = [
    ["LinkedIn", "Job board", `${title} openings${locationLabel}`, `https://www.linkedin.com/jobs/search/?keywords=${encodedQuery}&location=${encodedLocation}`],
    ["Indeed", "Job board", `${title} listings${locationLabel}`, `https://www.indeed.com/jobs?q=${encodedQuery}&l=${encodedLocation}`],
    ["Glassdoor", "Job board", `${title} roles with company context${locationLabel}`, `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodedQuery}&locKeyword=${encodedLocation}`],
    ["ZipRecruiter", "Job board", `${title} fast-apply matches${locationLabel}`, `https://www.ziprecruiter.com/jobs-search?search=${encodedQuery}&location=${encodedLocation}`],
    ["SimplyHired", "Job board", `${title} broad-market listings${locationLabel}`, `https://www.simplyhired.com/search?q=${encodedQuery}&l=${encodedLocation}`],
    ["Google Jobs", "Search", `${title} aggregated openings${locationLabel}`, `https://www.google.com/search?q=${encodeQuery(`${title} jobs ${location}`)}`],
  ].map(([platform, type, jobTitle, url]) => ({
    platform,
    type,
    title: jobTitle,
    description: skills.length
      ? `Matches role keywords from the job description: ${skills.slice(0, 3).join(", ")}. Search is limited to ${location}.`
      : `Uses the extracted role title "${title}" and searches only in ${location}.`,
    url,
    role: title,
    location,
    availability: "Selected-city search",
  }));

  return links.filter(hasValidJobUrl).slice(0, 12);
}

function createStrongerRewrite({ targetTitle, strongestTerms, missingLabels, impactReady }) {
  const focus = [...strongestTerms, ...missingLabels].slice(0, 3).join(", ") || "the target role requirements";
  if (/software|developer|engineer|frontend|backend|full stack|data|devops|api|dashboard/i.test(targetTitle)) {
    return `Built and improved ${strongestTerms[0] ?? "software"} solutions aligned with ${focus}, ${
      impactReady ? "showing measurable product impact" : "clarifying ownership, scope, and outcomes"
    } across technical and cross-functional work.`;
  }
  return `Supported ${targetTitle} priorities by applying ${focus}, clear ownership, reliable execution, and outcome-focused communication.`;
}

function normalizeResumeLine(value = "") {
  return String(value)
    .normalize("NFKC")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ")
    .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, "")
    .replace(/[•●▪◦]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function looksLikePdfGarbage(line = "") {
  const text = normalizeResumeLine(line);
  if (text.length < 2) return true;
  if (/copy of .*canva|canva canva|bafnw|dagx|endobj|xref|\/font|\/type|\/metadata|cidfont|tounicode/i.test(text)) return true;
  if (/[�]/.test(text)) return true;

  const compact = text.replace(/\s/g, "");
  const letters = (compact.match(/\p{L}/gu) || []).length;
  const numbers = (compact.match(/\p{N}/gu) || []).length;
  const common = (compact.match(/[.,:;()/#@+&%'"|_-]/g) || []).length;
  const asciiWords = (text.match(/[A-Za-z]{3,}/g) || []).length;
  const suspiciousLatin = (text.match(/[\u00a0-\u00bf\u00d7\u00f7\u0300-\u036f]/g) || []).length;
  const accentedLatin = (text.match(/[\u00c0-\u00ff]/g) || []).length;
  const suspicious = compact.length - letters - numbers - common;
  const symbolRatio = compact.length ? suspicious / compact.length : 1;
  const readableRatio = compact.length ? (letters + numbers) / compact.length : 0;
  if (asciiWords < 2 && suspiciousLatin + accentedLatin >= 4) return true;
  return symbolRatio > 0.18 && readableRatio < 0.72;
}

function sanitizeResumeText(value = "") {
  return String(value)
    .replace(/\r/g, "\n")
    .split(/\n+/)
    .map(normalizeResumeLine)
    .filter((line) => line && !looksLikePdfGarbage(line))
    .join("\n");
}

function findResumeLine(resume, pattern) {
  return sanitizeResumeText(resume)
    .split(/\n+/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .find((line) => pattern.test(line));
}

function getCleanResumeLines(resume = "") {
  return sanitizeResumeText(resume)
    .split(/\n+/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

function isContactLine(line = "") {
  return /@|https?:|linkedin|github|phone|email|address|\+?\d[\d\s().-]{6,}/i.test(line);
}

function extractContactText(lines = []) {
  const email = lines.join(" ").match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
  const directPhone = lines.find((line) => /\+?\d[\d\s().-]{6,}/i.test(line)) || "";
  const phoneLabelIndex = lines.findIndex((line) => /^phone\b/i.test(line));
  const phone = directPhone || (phoneLabelIndex >= 0 ? lines[phoneLabelIndex + 1] || "" : "");
  const addressLine = lines.find((line) => /^address\b/i.test(line))?.replace(/^address\s*:?\s*/i, "");
  return [
    phone ? `Phone: ${normalizeResumeLine(phone.replace(/^phone\s*:?\s*/i, ""))}` : "",
    email ? `Email: ${email}` : "",
    addressLine ? `Location: ${normalizeResumeLine(addressLine)}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

function findFirstLine(lines, pattern) {
  return lines.find((line) => pattern.test(line));
}

function isSectionHeading(line = "") {
  return /^(summary|profile|professional summary|objective|work experience|experience|employment|professional experience|work history|education|academic history|academic background|projects|portfolio|skills|technical skills|core skills|technologies|certifications|certificates|licenses|training|additional information)$/i.test(
    line.replace(/[:\-]/g, " ").trim(),
  );
}

function uniqueLines(lines = []) {
  const seen = new Set();
  return lines.filter((line) => {
    if (!line) return false;
    const key = normalizeResumeLine(line).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function sectionLines(lines, startPattern, stopPattern) {
  const startIndex = lines.findIndex((line) => startPattern.test(line.replace(/[:\-]/g, " ").trim()));
  if (startIndex < 0) return [];
  const rest = lines.slice(startIndex + 1);
  const stopIndex = rest.findIndex((line) => stopPattern.test(line.replace(/[:\-]/g, " ").trim()));
  return (stopIndex >= 0 ? rest.slice(0, stopIndex) : rest).filter((line) => !isSectionHeading(line));
}

function buildExperienceReplacement(text = "") {
  if (/perform(ed)? testing|did testing|software testing|test/i.test(text)) {
    return "Performed functional testing, identified software defects, and supported debugging to improve application reliability.";
  }
  if (/troubleshoot|bug|defect|software issue/i.test(text)) {
    return "Resolved software defects and supported debugging to improve application stability.";
  }
  if (/code|develop|programming|application/i.test(text)) {
    return "Developed and maintained clean application code while supporting reliable software functionality.";
  }
  return "";
}

function makeRecommendation({ id, section, currentText, currentIssue, improvedVersion, reason, priority = "Medium" }) {
  if (!currentText || !improvedVersion) return null;
  return {
    id,
    section,
    currentText,
    currentIssue,
    recommendedChange: improvedVersion,
    improvedVersion,
    reason,
    priority,
  };
}

const resumeSectionPatterns = {
  summary: /summary|profile|objective|overview|about/i,
  skills: /skills|technologies|tools|competencies|technical/i,
  experience: /experience|employment|work history|professional experience/i,
  projects: /project|portfolio|application|system|built|developed|created/i,
  education: /education|university|college|degree|bachelor|master|academic/i,
  certifications: /certification|certificate|license|training/i,
};

function sectionHasSignal(resume = "", section) {
  const pattern = resumeSectionPatterns[section];
  return pattern ? pattern.test(resume) : false;
}

function buildResumeRecommendations({ resume = "", targetTitle = "target role", matchedLabels = [], missingLabels = [], impactReady = false, fitScore = 0 }) {
  const lines = getCleanResumeLines(resume);
  const recommendations = [];
  const roleKeywords = [...new Set([...matchedLabels, ...missingLabels])].filter(Boolean);
  const keywordText = roleKeywords.slice(0, 5).join(", ") || "the most relevant job keywords";
  const truthfulText = matchedLabels.slice(0, 4).join(", ") || "relevant experience";
  const missingText = missingLabels.slice(0, 4).join(", ") || "clearer role-specific keywords";
  const nameLine = lines.find((line) => line.length > 2 && line.length < 70 && !isContactLine(line) && !isSectionHeading(line));
  const contactText = extractContactText(lines);
  const experienceSection = sectionLines(
    lines,
    /^(work experience|experience|employment|professional experience|work history)$/i,
    /^(education|academic history|academic background|projects|portfolio|skills|technical skills|certifications|additional information)$/i,
  );
  const summaryLine =
    lines.find((line) => line.length > 35 && line !== nameLine && !isContactLine(line) && !isSectionHeading(line) && !/university|college|bachelor|master|degree/i.test(line)) ||
    lines.find((line) => line !== nameLine && !isSectionHeading(line) && /software|developer|engineer|analyst|designer|manager|professional/i.test(line));
  const explicitSkillsLine = lines.find((line) => /^(technical skills|skills|core skills|technologies)\s*[:|-]/i.test(line));
  const skillEvidenceLine = findFirstLine(
    lines,
    /\b(react|javascript|typescript|python|java|sql|testing|api|frontend|backend)\b/i,
  );
  const skillsLine = explicitSkillsLine || (matchedLabels.length ? `Detected truthful skills: ${matchedLabels.slice(0, 6).join(", ")}` : skillEvidenceLine || "");
  const experiencePool = (experienceSection.length ? experienceSection : lines.filter((line) => !isContactLine(line) && !isSectionHeading(line) && line !== nameLine)).filter(
    (line) =>
      !/^(as an?|as a).*\bduties\b/i.test(line) &&
      !/\b(company|gmbh|inc|llc|ltd)\b/i.test(line) &&
      !(/\b(developer|engineer|analyst|designer|manager|intern|assistant|associate|tester|qa)\b/i.test(line) && /\b(19|20)\d{2}\b|\(|\)|present|current/i.test(line)),
  );
  const testingLine = experiencePool.find((line) => /testing|test/i.test(line));
  const bugLine = experiencePool.find((line) => /bug|defect|troubleshoot|issue/i.test(line));
  const codeLine = experiencePool.find((line) => /\bcode\b|develop|programming|application/i.test(line));
  const experienceLines = uniqueLines([testingLine, bugLine, codeLine]).slice(0, 3);
  const experienceText = experienceLines.join(" ");
  const experienceReplacement = buildExperienceReplacement(experienceText);
  const projectSection = sectionLines(
    lines,
    /^(projects|portfolio|personal projects)$/i,
    /^(education|academic history|academic background|skills|technical skills|certifications|additional information|work experience|experience)$/i,
  );
  const projectLine =
    projectSection.find((line) => /project|portfolio|\bbuilt\b|\bdeveloped\b|\bcreated\b|\bapplication\b/i.test(line)) ||
    lines.find((line) => /project|portfolio/i.test(line) && !isSectionHeading(line));
  const cleanProjectLine = projectLine && !/master|bachelor|university|college|degree|education|academic/i.test(projectLine) ? projectLine : "";
  const educationLine = lines.find((line) => !isSectionHeading(line) && !/student at/i.test(line) && /university|college|bachelor|master|degree/i.test(line));
  const certificationLine = lines.find((line) => !isSectionHeading(line) && /certification|certificate|license|training/i.test(line));

  [
    makeRecommendation({
      id: "personal-info-cleanup",
      section: "Personal Information",
      currentText: [nameLine, contactText].filter(Boolean).join(" | "),
      currentIssue: "Contact details should be easy for recruiters to scan.",
      improvedVersion: [nameLine, contactText].filter(Boolean).join(" | "),
      reason: "Keeps truthful personal information intact while presenting it clearly in the final resume header.",
      priority: "Low",
    }),
    makeRecommendation({
      id: "summary-role-alignment",
      section: "Professional Summary",
      currentText: summaryLine,
      currentIssue:
        missingLabels.length > matchedLabels.length
          ? `The summary does not make the ${targetTitle} match obvious enough.`
          : `The summary can connect the candidate's strongest evidence more directly to ${targetTitle}.`,
      improvedVersion: `${targetTitle} candidate with experience in ${truthfulText}, focused on reliable execution, clear ownership, and practical problem solving.`,
      reason: "A recruiter should understand the role fit in the first few seconds of reading.",
      priority: missingLabels.length ? "High" : "Medium",
    }),
    makeRecommendation({
      id: "skills-keyword-coverage",
      section: "Skills",
      currentText: skillsLine,
      currentIssue: missingLabels.length ? `Missing or weak ATS keywords: ${missingText}.` : "Skills are relevant but can be grouped more cleanly.",
      improvedVersion: `Skills: ${truthfulText}`,
      reason: "ATS systems score exact skills more reliably when they appear in a dedicated skills section.",
      priority: missingLabels.length >= 2 ? "High" : "Medium",
    }),
    makeRecommendation({
      id: "experience-proof",
      section: "Experience",
      currentText: experienceText,
      currentIssue: impactReady ? "The experience is useful, but the impact can be clearer." : "The experience uses weak task wording instead of achievement-based wording.",
      improvedVersion: experienceReplacement,
      reason: "Uses stronger action verbs and explains value without inventing companies, dates, metrics, or responsibilities.",
      priority: "High",
    }),
    makeRecommendation({
      id: "projects-relevance",
      section: "Projects",
      currentText: cleanProjectLine,
      currentIssue: "Project wording should explain what was built and why it matters for the target role.",
      improvedVersion: cleanProjectLine ? `${cleanProjectLine.replace(/[.;]\s*$/, "")} - clarified with tools used, ownership, and target-role relevance.` : "",
      reason: "Projects can support skill gaps when they clearly connect tools, scope, and outcomes.",
      priority: "Medium",
    }),
    makeRecommendation({
      id: "education-relevance",
      section: "Education",
      currentText: educationLine,
      currentIssue: "Education should stay factual while highlighting only relevant academic context.",
      improvedVersion: educationLine,
      reason: "Preserves degrees and institutions exactly while keeping the final resume concise.",
      priority: fitScore >= 78 ? "Low" : "Medium",
    }),
    makeRecommendation({
      id: "certifications-relevance",
      section: "Certifications / Additional Information",
      currentText: certificationLine,
      currentIssue: "Relevant credentials should be easy to find.",
      improvedVersion: certificationLine,
      reason: "Keeps real certifications visible without inventing credentials.",
      priority: "Medium",
    }),
    makeRecommendation({
      id: "ats-keyword-balance",
      section: "ATS Keywords",
      currentText: skillsLine || summaryLine,
      currentIssue: missingLabels.length ? `The job description emphasizes ${missingText}, but the resume does not clearly support all of them yet.` : "Keyword coverage is strong enough for light polishing.",
      improvedVersion: missingLabels.length
        ? `Place truthful keywords such as ${truthfulText} in the summary, skills, and relevant experience bullets. Keep unsupported keywords out of the final resume.`
        : `Keep ${keywordText} visible in summary, skills, and experience.`,
      reason: "Balanced keyword placement helps ATS matching while keeping the resume credible for human reviewers.",
      priority: missingLabels.length ? "High" : "Low",
    }),
  ]
    .filter(Boolean)
    .forEach((recommendation) => recommendations.push(recommendation));

  if (fitScore >= 78 && missingLabels.length <= 1) {
    return recommendations.map((item) =>
      item.priority === "High"
        ? {
            ...item,
            priority: "Medium",
            currentIssue: `${item.currentIssue} Overall match is already strong, so this is a polishing improvement.`,
          }
        : item,
    );
  }

  return recommendations;
}

function analyzeApplication({
  mode = "before",
  resume = "",
  resumeFileName = "",
  jobDescription = "",
  targetLocation = "",
  targetLocationObject = null,
  workPreferences = "",
}) {
  const cleanResume = sanitizeResumeText(resume);
  const resumeTerms = findTerms(cleanResume);
  const jobTerms = findTerms(jobDescription);
  const resumeTermKeys = new Set(resumeTerms.map((term) => term.key));
  const matchedTerms = jobTerms.filter((term) => resumeTermKeys.has(term.key));
  const missingTerms = jobTerms.filter((term) => !resumeTermKeys.has(term.key));
  const matchedLabels = matchedTerms.map((term) => term.label);
  const missingLabels = missingTerms.map((term) => term.label);
  const fallbackMissing = ["Recent measurable impact", "Exact role keywords", "Clear scope of ownership"];
  const gaps = (missingLabels.length ? missingLabels : fallbackMissing).slice(0, 5);
  const impactReady = hasImpact(resume);
  const targetTitle = inferJobTitle(jobDescription, [...matchedLabels, ...missingLabels]);
  const matchRatio = jobTerms.length ? matchedTerms.length / jobTerms.length : 0.45;
  const selectedLocation = normalizeSelectedJobLocation(targetLocationObject, targetLocation);
  const fitScore = clampScore(42 + matchRatio * 38 + (impactReady ? 9 : 0) + (selectedLocation || workPreferences ? 4 : 0));
  const riskLevel = fitScore >= 78 ? "Low" : fitScore >= 55 ? "Medium" : "High";

  return {
    fitScore,
    targetTitle,
    headline: mode === "before" ? "Your resume can be strengthened for this role." : "Your application story can be clearer.",
    verdict:
      fitScore >= 78
        ? "You look competitive for this role. The next improvement is making the strongest evidence faster to scan."
        : "You may be close, but the resume needs clearer proof that your experience matches the exact job language.",
    signals: [
      {
        title: missingTerms.length > matchedTerms.length ? "Important job signals are not obvious enough" : "Core role language is visible, but it can be sharper",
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
      {
        title: `${riskLevel} application risk signal`,
        confidence: riskLevel,
        detail:
          riskLevel === "Low"
            ? "The resume already shows several role signals. Keep improving scan speed and proof quality before applying."
            : riskLevel === "Medium"
              ? "The resume has usable evidence, but the match is not obvious enough in the first screen and strongest bullets."
              : "The resume does not yet make the target-role fit clear enough for a fast recruiter or ATS screen.",
      },
    ],
    strengths: matchedLabels.length ? matchedLabels.slice(0, 4) : ["Relevant experience", "Transferable skills", "Clearer story potential"],
    gaps,
    actions: [
      missingTerms.length
        ? `Add proof for ${missingLabels.slice(0, 2).join(" and ")} in your most recent experience.`
        : "Move your best matching keywords into the top summary and most recent role.",
      impactReady ? "Keep the metric, but add context: audience, scale, business reason, and result." : "Add at least two numbers where truthful.",
      "Rewrite 3 bullets so each one mirrors a truthful phrase from the job description.",
      "Apply only after the first screen of the resume clearly matches the job requirements.",
    ],
    rewrite: createStrongerRewrite({ targetTitle, strongestTerms: matchedLabels, missingLabels, impactReady }),
    resumeRecommendations: buildResumeRecommendations({
      resume: cleanResume,
      targetTitle,
      matchedLabels,
      missingLabels,
      impactReady,
      fitScore,
    }),
    matchedKeywords: matchedLabels,
    missingKeywords: gaps,
    sourceFile: resumeFileName,
    stats: {
      resumeWords: getWordCount(cleanResume),
      jobWords: getWordCount(jobDescription),
      optionalContext: Boolean(selectedLocation || workPreferences),
      selectedLocation,
      jobSignalsFound: jobTerms.length,
    },
    jobRecommendations: createJobRecommendations({ jobDescription, targetLocation, targetLocationObject, workPreferences }),
  };
}

module.exports = { MINIMUM_CHARACTERS, analyzeApplication, createJobRecommendations, findTerms, getWordCount };
