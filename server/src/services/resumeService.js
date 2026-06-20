const { findTerms } = require("./analysisService");

const sectionHeadings = {
  summary: /^(summary|profile|objective|about|professional summary)$/i,
  experience: /^(experience|work experience|employment|professional experience|work history)$/i,
  education: /^(education|academic background|academic history)$/i,
  projects: /^(projects|portfolio|personal projects)$/i,
  skills: /^(skills|technical skills|core skills|technologies|additional information)$/i,
  certifications: /^(certifications|certificates|licenses|training)$/i,
};

function normalizeTextForResume(value = "") {
  return String(value)
    .normalize("NFKC")
    .split("")
    .map((char) => {
      const code = char.charCodeAt(0);
      return code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127) ? char : " ";
    })
    .join("")
    .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, "")
    .replace(/[•●▪◦]/g, "-")
    .replace(/[“”]/g, "\"")
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function looksLikePdfGarbage(line = "") {
  const text = normalizeTextForResume(line);
  if (text.length < 2) return true;
  if (/copy of .*canva|canva canva|bafnw|dagx|endobj|xref|\/font|\/type|\/metadata|cidfont|tounicode/i.test(text)) return true;
  if (/[�]/.test(text)) return true;

  const compact = text.replace(/\s/g, "");
  if (!compact) return true;

  const letters = (compact.match(/\p{L}/gu) || []).length;
  const numbers = (compact.match(/\p{N}/gu) || []).length;
  const common = (compact.match(/[.,:;()/#@+&%'"|_-]/g) || []).length;
  const asciiWords = (text.match(/[A-Za-z]{3,}/g) || []).length;
  const suspiciousLatin = [...text].filter((char) => {
    const code = char.codePointAt(0) ?? 0;
    return (code >= 0x00a0 && code <= 0x00bf) || code === 0x00d7 || code === 0x00f7 || (code >= 0x0300 && code <= 0x036f);
  }).length;
  const accentedLatin = (text.match(/[\u00c0-\u00ff]/g) || []).length;
  const suspicious = compact.length - letters - numbers - common;
  const symbolRatio = suspicious / compact.length;
  const readableRatio = (letters + numbers) / compact.length;
  const longEncodedToken = /[A-Za-z]{3,}\d{2,}|[A-Z]{4,}[a-z][A-Za-z0-9]{5,}/.test(compact);

  if (asciiWords < 2 && suspiciousLatin + accentedLatin >= 4) return true;
  return (symbolRatio > 0.18 && readableRatio < 0.72) || (longEncodedToken && symbolRatio > 0.08);
}

function sanitizeResumeText(value = "") {
  const seen = new Set();
  return String(value)
    .replace(/\r/g, "\n")
    .split(/\n+/)
    .map(normalizeTextForResume)
    .filter((line) => line && !looksLikePdfGarbage(line))
    .filter((line) => {
      const key = line.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 160)
    .join("\n");
}

function splitResumeLines(text = "") {
  return sanitizeResumeText(text)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function unique(items) {
  return [...new Set(items.map((item) => normalizeTextForResume(item)).filter(Boolean))];
}

function limitWords(text = "", maxWords = 28) {
  const words = normalizeTextForResume(text).split(/\s+/).filter(Boolean);
  return words.length > maxWords ? words.slice(0, maxWords).join(" ") : words.join(" ");
}

function stripBullet(line = "") {
  return normalizeTextForResume(line).replace(/^[-*]\s*/, "").replace(/[.;]\s*$/, "");
}

function isSectionHeading(line = "") {
  const clean = normalizeTextForResume(line).replace(/[:\-]/g, " ").trim();
  return Object.values(sectionHeadings).some((pattern) => pattern.test(clean));
}

function capitalizeSentence(text = "") {
  const clean = normalizeTextForResume(text);
  return clean ? `${clean.charAt(0).toUpperCase()}${clean.slice(1)}` : clean;
}

function isContactLine(line = "") {
  return /@|https?:|linkedin|github|phone|email|address|\+?\d[\d\s().-]{6,}/i.test(line);
}

function extractPhone(lines) {
  const direct = lines.find((line) => /\+?\d[\d\s().-]{6,}/i.test(line));
  if (direct) return direct.replace(/^phone\s*:?\s*/i, "");
  const labelIndex = lines.findIndex((line) => /^phone\b/i.test(line));
  return labelIndex >= 0 ? lines[labelIndex + 1] || "" : "";
}

function extractContact(lines) {
  const email = lines.join(" ").match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
  const phone = extractPhone(lines);
  const links = unique(lines.filter((line) => /https?:|linkedin|github/i.test(line))).slice(0, 3);
  const firstSectionIndex = lines.findIndex(isSectionHeading);
  const headerLines = firstSectionIndex >= 0 ? lines.slice(0, firstSectionIndex) : lines.slice(0, 10);
  const explicitAddress = lines.find((line) => /address/i.test(line));
  const inferredLocation = headerLines.find(
    (line) =>
      /\b(frankfurt|berlin|mumbai|surat|ahmedabad|new york|london|canada|germany|india|usa)\b/i.test(line) &&
      !/@/.test(line) &&
      !/university|college|school|academic|education|student at/i.test(line),
  );
  const location =
    explicitAddress
      ?.replace(/^address\s*:?\s*/i, "")
      .trim() ||
    inferredLocation ||
    "";

  return {
    email,
    phone: normalizeTextForResume(phone),
    location: normalizeTextForResume(location),
    links,
  };
}

function classifyLines(lines) {
  const sections = {
    summary: [],
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
  };
  let current = "summary";

  lines.forEach((line) => {
    const clean = line.replace(/[:\-]/g, " ").trim();
    const heading = Object.entries(sectionHeadings).find(([, pattern]) => pattern.test(clean));
    if (heading) {
      current = heading[0];
      return;
    }
    if (!isContactLine(line)) {
      sections[current].push(line);
    }
  });

  return sections;
}

function extractName(lines) {
  const nameLine = lines.find(
    (line) =>
      line.length > 2 &&
      line.length < 70 &&
      !isContactLine(line) &&
      !/student at|resume|curriculum|summary|experience|education|skills|phone|email|address/i.test(line),
  );
  return nameLine || "Resume Candidate";
}

function extractSkills(sections, resumeText, analysisSuggestions) {
  const detected = findTerms(resumeText).map((term) => term.label);
  const explicit = sections.skills
    .join(" ")
    .split(/[,|/;-]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 1 && item.length < 34 && !/technical skills|other skills|operating system/i.test(item));
  return unique([...(analysisSuggestions.matchedKeywords || []), ...detected, ...explicit]).slice(0, 12);
}

function getOriginalSummary(sections) {
  return (
    sections.summary.find((line) => line.length > 35 && !/student at|phone|email|address/i.test(line)) ||
    sections.experience.find((line) => line.length > 35) ||
    ""
  );
}

function makeSummary({ sections, role, skills, applySummary }) {
  const source = getOriginalSummary(sections);
  const sourceBase = source
    .replace(/^dedicated as an?\s*/i, "")
    .replace(/^as an?\s*/i, "")
    .replace(/\bmy duties are\b/i, "experience includes")
    .replace(/[.;]\s*$/, "");
  const base = capitalizeSentence(limitWords(sourceBase || `${role} candidate with relevant experience`, 24));

  if (!applySummary) return `${base}.`;

  const focus = skills.slice(0, 4).join(", ") || "relevant role requirements";
  return `${base}. Skilled in ${focus}, with a focus on reliable execution, clear ownership, and practical problem solving.`;
}

function extractExperienceMeta(experienceLines) {
  const roleLine = experienceLines.find((line) => /developer|engineer|analyst|designer|manager|intern|assistant|associate|tester|qa/i.test(line)) || "";
  const role = roleLine.replace(/\(([^)]*)\)/g, "").trim();
  const dates =
    roleLine.match(/\(([^)]*)\)/)?.[1] ||
    experienceLines.find((line) => /\b(19|20)\d{2}\b|present|current/i.test(line))?.match(/((?:\b(?:19|20)\d{2}\b|present|current|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[^|,]*)/i)?.[0] ||
    "";
  const roleIndex = roleLine ? experienceLines.indexOf(roleLine) : -1;
  const company =
    experienceLines
      .slice(Math.max(0, roleIndex + 1), roleIndex >= 0 ? roleIndex + 4 : 4)
      .find((line) => line.length < 90 && !/^[-*]/.test(line) && !/duties|responsibilities|testing|troubleshoot|\bcode\b|coding|document|bug/i.test(line)) || "";

  return { role, company, dates };
}

function improveBullet(line, skills) {
  const text = stripBullet(line);
  const skillFocus = skills.filter((skill) => !/testing|performance|metrics|impact/i.test(skill)).slice(0, 2).join(" and ");

  if (/perform(ed)? testing|did testing|software testing/i.test(text)) {
    return "Performed functional testing and collaborated on issue validation to support reliable software releases.";
  }
  if (/troubleshoot|bug|defect|software issue/i.test(text)) {
    return "Resolved software defects and improved application stability through debugging, testing, and clear documentation.";
  }
  if (/writing|maintain(?:ing)? code|developed|programming/i.test(text)) {
    return `Developed and maintained clean application code${skillFocus ? ` using ${skillFocus}` : ""} while supporting maintainable software functionality.`;
  }
  if (/document|documentation/i.test(text)) {
    return "Created and maintained technical documentation to improve handoff clarity and long-term maintainability.";
  }
  if (/api|react|javascript|python|java|sql|frontend|backend/i.test(text)) {
    return `Built and improved software features with ${skillFocus || "relevant technologies"}, focusing on usability, reliability, and maintainable implementation.`;
  }

  const withoutWeakLead = text.replace(/^(worked on|helped with|responsible for|my duties are:?|duties include:?)/i, "").trim();
  return withoutWeakLead
    ? limitWords(`${withoutWeakLead.charAt(0).toUpperCase()}${withoutWeakLead.slice(1)} with clear ownership and reliable follow-through`, 22)
    : "";
}

function toExperienceBullets(lines, skills, applyExperience) {
  const candidates = lines
    .map(stripBullet)
    .filter((line) => line.length > 8)
    .filter((line) => !/duties are|responsibilities|developer\s*\(|company|university/i.test(line));

  const bullets = applyExperience ? candidates.map((line) => improveBullet(line, skills)) : candidates.map((line) => limitWords(line, 18));
  return unique(bullets).filter(Boolean).slice(0, 4);
}

function extractProjects(sections, skills, role, applyProjects) {
  return unique(
    sections.projects
      .filter((line) => line.length > 16)
      .map((line) =>
        applyProjects && skills.length
          ? limitWords(`${stripBullet(line)} using ${skills.slice(0, 2).join(" and ")}`, 22)
          : limitWords(stripBullet(line), 20),
      ),
  ).slice(0, 3);
}

function hasSelected(selectedIds, idPart) {
  return selectedIds.some((id) => id.includes(idPart));
}

function generateOptimizedResume({
  extractedResumeText = "",
  selectedTemplate = "modern-professional",
  analysisSuggestions = {},
  selectedRecommendationIds = [],
}) {
  const cleanResumeText = sanitizeResumeText(extractedResumeText);
  const lines = splitResumeLines(cleanResumeText);
  const sections = classifyLines(lines);
  const contact = extractContact(lines);
  const role = analysisSuggestions.targetTitle || "professional role";
  const skills = extractSkills(sections, cleanResumeText, analysisSuggestions);
  const selectedIds = selectedRecommendationIds.length
    ? selectedRecommendationIds
    : (analysisSuggestions.resumeRecommendations || []).map((item) => item.id);
  const experienceMeta = extractExperienceMeta(sections.experience);
  const experienceBullets = toExperienceBullets(sections.experience, skills, hasSelected(selectedIds, "experience"));
  const experience = experienceBullets.length
    ? [
        {
          ...experienceMeta,
          bullets: experienceBullets,
        },
      ]
    : [];

  return {
    name: extractName(lines),
    contact,
    summary: makeSummary({ sections, role, skills, applySummary: hasSelected(selectedIds, "summary") }),
    skills: hasSelected(selectedIds, "skills") || hasSelected(selectedIds, "keyword") ? skills : skills.slice(0, 8),
    experience,
    education: unique(sections.education.filter((line) => line.length > 5)).slice(0, 4),
    projects: extractProjects(sections, skills, role, hasSelected(selectedIds, "projects")),
    certifications: unique(sections.certifications.filter((line) => line.length > 5)).slice(0, 3),
    template: selectedTemplate,
  };
}

module.exports = { generateOptimizedResume, sanitizeResumeText };
