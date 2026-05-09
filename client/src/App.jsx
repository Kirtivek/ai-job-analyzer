import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { jsPDF } from "jspdf";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import pdfWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.mjs?url";
import "./App.css";

const MINIMUM_CHARACTERS = 60;

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const modes = [
  {
    id: "before",
    title: "Resume Match Analyzer",
    description: "Check your resume against the role before you apply.",
    headline: "Your resume can be strengthened for this role.",
  },
];

const languageOptions = [
  { id: "en", label: "English" },
  { id: "es", label: "Español" },
  { id: "fr", label: "Français" },
  { id: "de", label: "Deutsch" },
  { id: "it", label: "Italiano" },
  { id: "pt", label: "Português" },
  { id: "nl", label: "Nederlands" },
  { id: "sv", label: "Svenska" },
  { id: "pl", label: "Polski" },
  { id: "tr", label: "Türkçe" },
  { id: "hi", label: "हिन्दी" },
  { id: "zh", label: "中文" },
  { id: "ja", label: "日本語" },
  { id: "ko", label: "한국어" },
  { id: "ar", label: "العربية" },
];

const uiTranslations = {
  en: {
    analyzer: "Analyzer",
    results: "Results",
    language: "Language",
    mode_before_title: "Resume Match Analyzer",
    mode_before_description: "Check your resume against the role before you apply.",
    privateCareerClarity: "Private resume intelligence",
    heroTitle: "Improve your resume match before you apply.",
    heroBody:
      "Upload a PDF resume, add the role details, and get a focused ATS-style report with fit signals, gaps, job links, and practical next steps.",
    pdfFirst: "PDF first",
    noManualPaste: "No manual resume paste",
    separateResults: "Separate results",
    cleanReportPage: "Clean report page",
    actionable: "Actionable",
    rewriteGuidance: "Rewrite guidance included",
    step1: "Step 1",
    chooseSituation: "Resume match setup",
    step2: "Step 2",
    addMaterials: "Add your materials",
    step3: "Step 3",
    jobSearchPreferences: "Job search preferences",
    targetLocation: "Target location",
    targetLocationHint: "Type a country, state, province, or major city.",
    targetLocationPlaceholder: "Example: Berlin, Remote, New York hybrid...",
    workPreferences: "Work preferences",
    workPreferencesHint: "Optional preferences such as remote, visa, salary, seniority, or industry.",
    workPreferencesPlaceholder: "Example: Remote SaaS roles, mid-level, frontend, visa sponsorship...",
    resumePdf: "Resume PDF",
    uploadResume: "Upload your resume",
    uploadResumeHint: "Use a text-based PDF so the analyzer can read your experience clearly.",
    ready: "Ready",
    required: "Required",
    choosePdf: "Choose PDF resume",
    readingResume: "Reading resume text...",
    uploadSurface: "Drag-style upload surface with professional parsing feedback",
    replacePdf: "Replace PDF",
    uploadPdf: "Upload PDF",
    remove: "Remove",
    jobDescription: "Job Description",
    jobDescriptionHint: "Paste the role you applied to.",
    jobDescriptionPlaceholder: "Paste the job description here...",
    rejectionEmailUpload: "Rejection Email Upload",
    rejectionEmailHint: "Paste the rejection email or recruiter feedback after choosing After Rejection.",
    rejectionEmailPlaceholder: "Paste the rejection email or recruiter feedback...",
    interviewNotes: "Interview Notes",
    interviewNotesHint: "Add interview questions, weak answers, recruiter notes, or feedback.",
    interviewNotesPlaceholder: "Add interview notes, recruiter calls, or what felt unclear...",
    sample: "Sample",
    clear: "Clear",
    optionalContext: "Optional context",
    readyGenerate: "Ready to generate your report",
    requiredMaterials: "Resume PDF and job description are required",
    resultsOpen: "Results open on a dedicated page with a professional PDF report.",
    analyzing: "Analyzing...",
    analyzeResume: "Analyze Resume",
    readiness: "Readiness",
    unlockResults: "Upload a readable PDF resume and add the job description to unlock the results page.",
    quickActions: "Quick actions",
    clearAll: "Clear All",
    reportIncludes: "Report includes",
    likelySignals: "Application risk signal",
    matchedKeywords: "Matched and missing role keywords",
    specificActions: "Specific next actions",
    strongerBulletIncluded: "A stronger resume bullet",
    smartJobMatches: "Smart job matches",
    analysisResults: "Analysis results",
    fitScore: "Fit score",
    downloadReport: "Download PDF Report",
    newAnalysis: "New Analysis",
    resumeOptimization: "Resume optimization",
    improveQuestion: "Would you like us to improve your resume based on the analysis?",
    improveBody:
      "We scan the full uploaded resume, preserve the visual source as closely as possible, and rewrite relevant text sections for the target role without inventing experience.",
    preparingPreview: "Preparing Preview...",
    changeResume: "Change My Resume",
    modifiedPreview: "Modified resume preview",
    reviewBeforeDownload: "Review the resume before downloading",
    appliedEdits: "layout-safe text edits applied",
    originalPreview: "Original layout preview with recommended text changes",
    previewUnavailable: "Preview unavailable",
    textChanges: "Text changes",
    applied: "Applied",
    recommended: "Recommended",
    downloadModifiedResume: "Download Modified Resume",
    discardChanges: "Discard Changes",
    resumeSource: "Resume source",
    uploadedPdf: "Uploaded PDF",
    matchedSignals: "Matched signals",
    needsKeywords: "Needs clearer keywords",
    fixNext: "Fix next",
    topSignals: "Application Risk Signals",
    strengths: "Strengths",
    gapsToFix: "Gaps To Fix",
    nextActions: "Next Best Actions",
    strongerResumeBullet: "Stronger Resume Bullet",
    smartJobRecommendations: "Smart Job Recommendations",
    analyzingEyebrow: "Analyzing",
    buildingReport: "Building your resume match report",
    comparingMaterials: "Comparing your PDF resume against the target role, location, and job search preferences.",
    noReport: "No report yet",
    runAnalysis: "Run an analysis first.",
    emptyResultsBody: "Upload your resume PDF and job description on the analyzer page, then your results will appear here.",
    backToAnalyzer: "Back to Analyzer",
  },
  es: {
    analyzer: "Analizador",
    results: "Resultados",
    language: "Idioma",
    mode_before_title: "Escaneo ATS del CV",
    mode_before_description: "Revisa tu CV frente al puesto antes de postular.",
    mode_rejected_title: "Despues del rechazo",
    mode_rejected_description: "Entiende razones probables del rechazo con CV, puesto y correo.",
    mode_interview_title: "Despues de entrevista",
    mode_interview_description: "Detecta riesgos de entrevista en preguntas, respuestas y feedback.",
    heroTitle: "Encuentra la razon probable del rechazo.",
    heroBody: "Sube tu CV en PDF, agrega los detalles del puesto y recibe un informe claro con señales, brechas y próximos pasos.",
    chooseSituation: "Elige tu situacion",
    addMaterials: "Agrega tus materiales",
    jobSearchPreferences: "Preferencias de busqueda",
    targetLocation: "Ubicacion objetivo",
    workPreferences: "Preferencias de trabajo",
    uploadResume: "Sube tu CV",
    jobDescription: "Descripcion del puesto",
    rejectionEmailUpload: "Correo de rechazo",
    interviewNotes: "Notas de entrevista",
    readyGenerate: "Listo para generar tu informe",
    requiredMaterials: "Se requieren CV en PDF y descripcion del puesto",
    analyzeResume: "Analizar CV",
    analyzeRejection: "Analizar mi rechazo",
    readiness: "Preparacion",
    quickActions: "Acciones rapidas",
    clearAll: "Limpiar todo",
    reportIncludes: "El informe incluye",
    smartJobMatches: "Empleos sugeridos",
    analysisResults: "Resultados del analisis",
    fitScore: "Puntaje de ajuste",
    copyReport: "Copiar informe",
    copyBullet: "Copiar viñeta",
    downloadReport: "Descargar informe",
    newAnalysis: "Nuevo analisis",
    resumeOptimization: "Optimizacion del CV",
    improveQuestion: "Quieres que mejoremos tu CV segun el analisis?",
    improveBody: "Escaneamos todo el CV subido, preservamos el diseño lo mas posible y reescribimos las secciones relevantes sin inventar experiencia.",
    changeResume: "Cambiar mi CV",
    modifiedPreview: "Vista previa del CV modificado",
    reviewBeforeDownload: "Revisa el CV antes de descargarlo",
    textChanges: "Cambios de texto",
    downloadModifiedResume: "Descargar CV modificado",
    discardChanges: "Descartar cambios",
    topSignals: "Principales señales de rechazo",
    strengths: "Fortalezas",
    gapsToFix: "Brechas a corregir",
    nextActions: "Mejores siguientes acciones",
    strongerResumeBullet: "Viñeta de CV mas fuerte",
    smartJobRecommendations: "Recomendaciones de empleo",
  },
  fr: {
    analyzer: "Analyseur",
    results: "Resultats",
    language: "Langue",
    mode_before_title: "Scan ATS du CV",
    mode_before_description: "Comparez votre CV au poste avant de postuler.",
    mode_rejected_title: "Apres un refus",
    mode_rejected_description: "Comprenez les raisons probables avec le CV, le poste et l'e-mail.",
    mode_interview_title: "Apres entretien",
    mode_interview_description: "Identifiez les risques lies aux questions, reponses et retours.",
    heroTitle: "Trouvez la raison probable du refus.",
    heroBody: "Importez votre CV PDF, ajoutez les details du poste et recevez un rapport clair avec signaux, ecarts et actions.",
    chooseSituation: "Choisissez votre situation",
    addMaterials: "Ajoutez vos documents",
    jobSearchPreferences: "Preferences de recherche",
    targetLocation: "Lieu cible",
    workPreferences: "Preferences de travail",
    uploadResume: "Importer votre CV",
    jobDescription: "Description du poste",
    rejectionEmailUpload: "E-mail de refus",
    interviewNotes: "Notes d'entretien",
    readyGenerate: "Pret a generer le rapport",
    requiredMaterials: "CV PDF et description du poste requis",
    analyzeResume: "Analyser le CV",
    analyzeRejection: "Analyser mon refus",
    readiness: "Preparation",
    quickActions: "Actions rapides",
    clearAll: "Tout effacer",
    reportIncludes: "Le rapport inclut",
    smartJobMatches: "Offres recommandees",
    analysisResults: "Resultats de l'analyse",
    fitScore: "Score d'adequation",
    copyReport: "Copier le rapport",
    copyBullet: "Copier la phrase",
    downloadReport: "Telecharger le rapport",
    newAnalysis: "Nouvelle analyse",
    resumeOptimization: "Optimisation du CV",
    improveQuestion: "Souhaitez-vous ameliorer votre CV selon l'analyse ?",
    improveBody: "Nous analysons tout le CV importe, preservons sa mise en page autant que possible et reecrivons les sections utiles sans inventer d'experience.",
    changeResume: "Modifier mon CV",
    modifiedPreview: "Apercu du CV modifie",
    reviewBeforeDownload: "Verifiez le CV avant de le telecharger",
    textChanges: "Changements de texte",
    downloadModifiedResume: "Telecharger le CV modifie",
    discardChanges: "Annuler les changements",
    topSignals: "Principaux signaux de refus",
    strengths: "Forces",
    gapsToFix: "Ecarts a corriger",
    nextActions: "Meilleures prochaines actions",
    strongerResumeBullet: "Phrase de CV renforcee",
    smartJobRecommendations: "Recommandations d'emploi",
  },
  de: {
    analyzer: "Analyse",
    results: "Ergebnisse",
    language: "Sprache",
    mode_before_title: "ATS-Lebenslaufcheck",
    mode_before_description: "Pruefe deinen Lebenslauf vor der Bewerbung gegen die Stelle.",
    mode_rejected_title: "Nach Absage",
    mode_rejected_description: "Verstehe wahrscheinliche Absagegruende aus Lebenslauf, Rolle und E-Mail.",
    mode_interview_title: "Nach Interview",
    mode_interview_description: "Finde Interview-Risiken aus Fragen, Antworten und Feedback.",
    heroTitle: "Finde den wahrscheinlichen Grund fuer die Absage.",
    heroBody: "Lade deinen PDF-Lebenslauf hoch, fuege die Stellendetails hinzu und erhalte einen klaren Bericht mit Signalen, Luecken und naechsten Schritten.",
    chooseSituation: "Situation waehlen",
    addMaterials: "Unterlagen hinzufuegen",
    jobSearchPreferences: "Job-Suchpraeferenzen",
    targetLocation: "Zielstandort",
    workPreferences: "Arbeitswuensche",
    uploadResume: "Lebenslauf hochladen",
    jobDescription: "Stellenbeschreibung",
    rejectionEmailUpload: "Absage-E-Mail",
    interviewNotes: "Interviewnotizen",
    readyGenerate: "Bereit fuer den Bericht",
    requiredMaterials: "PDF-Lebenslauf und Stellenbeschreibung sind erforderlich",
    analyzeResume: "Lebenslauf analysieren",
    analyzeRejection: "Absage analysieren",
    readiness: "Bereitschaft",
    quickActions: "Schnellaktionen",
    clearAll: "Alles loeschen",
    reportIncludes: "Bericht enthaelt",
    smartJobMatches: "Passende Jobs",
    analysisResults: "Analyseergebnisse",
    fitScore: "Match-Score",
    copyReport: "Bericht kopieren",
    copyBullet: "Bullet kopieren",
    downloadReport: "Bericht herunterladen",
    newAnalysis: "Neue Analyse",
    resumeOptimization: "Lebenslauf-Optimierung",
    improveQuestion: "Sollen wir deinen Lebenslauf basierend auf der Analyse verbessern?",
    improveBody: "Wir scannen den gesamten hochgeladenen Lebenslauf, erhalten das Layout so gut wie moeglich und schreiben relevante Abschnitte ohne erfundene Erfahrung um.",
    changeResume: "Lebenslauf aendern",
    modifiedPreview: "Vorschau des geaenderten Lebenslaufs",
    reviewBeforeDownload: "Vor dem Download pruefen",
    textChanges: "Textaenderungen",
    downloadModifiedResume: "Geaenderten Lebenslauf herunterladen",
    discardChanges: "Aenderungen verwerfen",
    topSignals: "Wichtigste Absagesignale",
    strengths: "Staerken",
    gapsToFix: "Luecken beheben",
    nextActions: "Naechste beste Schritte",
    strongerResumeBullet: "Staerkerer Lebenslauf-Bullet",
    smartJobRecommendations: "Job-Empfehlungen",
  },
};

const uiTranslationAugments = {
  es: {
    privateCareerClarity: "Inteligencia privada de CV",
    heroTitle: "Mejora la compatibilidad de tu CV antes de postular.",
    heroBody: "Sube un CV en PDF, agrega los detalles del puesto y recibe un informe ATS con señales, brechas, enlaces de empleo y próximos pasos.",
    pdfFirst: "PDF primero",
    noManualPaste: "Sin pegar el CV manualmente",
    separateResults: "Resultados separados",
    cleanReportPage: "Página de informe limpia",
    actionable: "Accionable",
    rewriteGuidance: "Guía de mejora incluida",
    step1: "Paso 1",
    step2: "Paso 2",
    step3: "Paso 3",
    chooseSituation: "Configura el análisis del CV",
    targetLocationHint: "Escribe un país, estado, provincia o ciudad principal.",
    targetLocationPlaceholder: "Ejemplo: Berlin, remoto, Nueva York híbrido...",
    workPreferencesHint: "Preferencias opcionales como remoto, visa, salario, nivel o industria.",
    workPreferencesPlaceholder: "Ejemplo: SaaS remoto, nivel medio, frontend, visa...",
    resumePdf: "CV PDF",
    uploadResumeHint: "Usa un PDF con texto para que el analizador pueda leer tu experiencia.",
    ready: "Listo",
    required: "Requerido",
    choosePdf: "Elegir CV PDF",
    readingResume: "Leyendo texto del CV...",
    uploadSurface: "Zona de carga con lectura profesional del PDF",
    replacePdf: "Reemplazar PDF",
    uploadPdf: "Subir PDF",
    remove: "Quitar",
    jobDescriptionHint: "Pega el puesto objetivo o la descripción del empleo.",
    jobDescriptionPlaceholder: "Pega aquí la descripción del puesto...",
    readyGenerate: "Listo para generar el informe",
    resultsOpen: "Los resultados se abren en una página dedicada con informe PDF profesional.",
    analyzing: "Analizando...",
    unlockResults: "Sube un CV PDF legible y agrega la descripción del puesto para desbloquear resultados.",
    likelySignals: "Señal de riesgo de solicitud",
    matchedKeywords: "Palabras clave coincidentes y faltantes",
    specificActions: "Siguientes acciones específicas",
    strongerBulletIncluded: "Una viñeta de CV más fuerte",
    fitScore: "Puntuación",
    downloadReport: "Descargar informe PDF",
    resumeOptimization: "Optimización del CV",
    applied: "Aplicado",
    recommended: "Recomendado",
    appliedEdits: "ediciones de texto aplicadas",
    originalPreview: "Vista previa original con cambios recomendados",
    previewUnavailable: "Vista previa no disponible",
    modifiedPreview: "Vista previa del CV modificado",
    reviewBeforeDownload: "Revisa el CV antes de descargarlo",
    downloadModifiedResume: "Descargar CV modificado",
    discardChanges: "Descartar cambios",
    resumeSource: "Fuente del CV",
    uploadedPdf: "PDF subido",
    matchedSignals: "Señales coincidentes",
    needsKeywords: "Necesita palabras clave más claras",
    fixNext: "Corregir después",
    topSignals: "Señales de riesgo de solicitud",
    strengths: "Fortalezas",
    gapsToFix: "Brechas a corregir",
    nextActions: "Mejores siguientes acciones",
    strongerResumeBullet: "Viñeta de CV más fuerte",
    smartJobRecommendations: "Recomendaciones inteligentes de empleo",
    analyzingEyebrow: "Analizando",
    buildingReport: "Creando tu informe de compatibilidad",
    comparingMaterials: "Comparando tu CV PDF con el puesto, ubicación y preferencias.",
    noReport: "Aún no hay informe",
    runAnalysis: "Ejecuta primero un análisis.",
    emptyResultsBody: "Sube tu CV PDF y la descripción del puesto en la página del analizador.",
    backToAnalyzer: "Volver al analizador",
  },
  fr: {
    privateCareerClarity: "Intelligence CV privée",
    heroTitle: "Améliorez l'adéquation de votre CV avant de postuler.",
    heroBody: "Importez un CV PDF, ajoutez le poste cible et recevez un rapport ATS avec signaux, écarts, liens d'emploi et actions.",
    pdfFirst: "PDF d'abord",
    noManualPaste: "Aucune saisie manuelle du CV",
    separateResults: "Résultats séparés",
    cleanReportPage: "Page de rapport claire",
    actionable: "Actionnable",
    rewriteGuidance: "Conseils de réécriture inclus",
    step1: "Étape 1",
    step2: "Étape 2",
    step3: "Étape 3",
    chooseSituation: "Configurer l'analyse du CV",
    targetLocationHint: "Saisissez un pays, état, province ou grande ville.",
    ready: "Prêt",
    required: "Requis",
    choosePdf: "Choisir un CV PDF",
    uploadPdf: "Importer PDF",
    remove: "Retirer",
    readyGenerate: "Prêt à générer le rapport",
    resultsOpen: "Les résultats s'ouvrent avec un rapport PDF professionnel.",
    analyzing: "Analyse...",
    likelySignals: "Signal de risque de candidature",
    matchedKeywords: "Mots-clés présents et manquants",
    specificActions: "Actions précises",
    strongerBulletIncluded: "Une phrase de CV renforcée",
    downloadReport: "Télécharger le rapport PDF",
    resumeOptimization: "Optimisation du CV",
    improveQuestion: "Souhaitez-vous améliorer votre CV selon l'analyse ?",
    improveBody: "Nous analysons tout le CV, préservons la mise en page autant que possible et réécrivons les sections utiles.",
    changeResume: "Modifier mon CV",
    preparingPreview: "Préparation de l'aperçu...",
    modifiedPreview: "Aperçu du CV modifié",
    reviewBeforeDownload: "Vérifiez le CV avant téléchargement",
    appliedEdits: "modifications de texte appliquées",
    originalPreview: "Aperçu original avec changements recommandés",
    previewUnavailable: "Aperçu indisponible",
    textChanges: "Changements de texte",
    applied: "Appliqué",
    recommended: "Recommandé",
    downloadModifiedResume: "Télécharger le CV modifié",
    discardChanges: "Annuler les changements",
    resumeSource: "Source du CV",
    uploadedPdf: "PDF importé",
    matchedSignals: "Signaux correspondants",
    needsKeywords: "Mots-clés à clarifier",
    fixNext: "À corriger",
    topSignals: "Signaux de risque de candidature",
    strengths: "Forces",
    gapsToFix: "Écarts à corriger",
    nextActions: "Meilleures prochaines actions",
    strongerResumeBullet: "Phrase de CV renforcée",
    smartJobRecommendations: "Recommandations d'emploi intelligentes",
    analyzingEyebrow: "Analyse",
    buildingReport: "Création du rapport de correspondance",
    comparingMaterials: "Comparaison du CV PDF avec le poste, le lieu et les préférences.",
    noReport: "Aucun rapport",
    runAnalysis: "Lancez d'abord une analyse.",
    emptyResultsBody: "Importez votre CV PDF et la description du poste sur la page d'analyse.",
    backToAnalyzer: "Retour à l'analyseur",
  },
  de: {
    privateCareerClarity: "Private Lebenslauf-Intelligenz",
    heroTitle: "Verbessere den Match deines Lebenslaufs vor der Bewerbung.",
    heroBody: "Lade einen PDF-Lebenslauf hoch, füge die Rolle hinzu und erhalte einen ATS-Bericht mit Signalen, Lücken, Joblinks und nächsten Schritten.",
    chooseSituation: "Lebenslauf-Match einrichten",
    targetLocationHint: "Gib ein Land, Bundesland, eine Provinz oder Großstadt ein.",
    resultsOpen: "Die Ergebnisse öffnen sich mit einem professionellen PDF-Bericht.",
    likelySignals: "Bewerbungsrisiko-Signal",
    downloadReport: "PDF-Bericht herunterladen",
    resumeOptimization: "Lebenslauf-Optimierung",
    improveQuestion: "Sollen wir deinen Lebenslauf anhand der Analyse verbessern?",
    improveBody: "Wir prüfen den gesamten Lebenslauf, erhalten das Layout möglichst gut und schreiben relevante Abschnitte passend zur Rolle um.",
    changeResume: "Lebenslauf verbessern",
    preparingPreview: "Vorschau wird erstellt...",
    modifiedPreview: "Vorschau des geänderten Lebenslaufs",
    reviewBeforeDownload: "Vor dem Download prüfen",
    appliedEdits: "Textänderungen angewendet",
    originalPreview: "Originalvorschau mit empfohlenen Änderungen",
    previewUnavailable: "Vorschau nicht verfügbar",
    textChanges: "Textänderungen",
    applied: "Angewendet",
    recommended: "Empfohlen",
    downloadModifiedResume: "Geänderten Lebenslauf herunterladen",
    discardChanges: "Änderungen verwerfen",
    resumeSource: "Lebenslaufquelle",
    uploadedPdf: "Hochgeladenes PDF",
    matchedSignals: "Passende Signale",
    needsKeywords: "Keywords müssen klarer sein",
    fixNext: "Als Nächstes beheben",
    topSignals: "Bewerbungsrisiko-Signale",
    strengths: "Stärken",
    gapsToFix: "Lücken beheben",
    nextActions: "Nächste beste Schritte",
    strongerResumeBullet: "Stärkerer Lebenslauf-Bullet",
    smartJobRecommendations: "Intelligente Job-Empfehlungen",
    analyzingEyebrow: "Analyse",
    buildingReport: "Match-Bericht wird erstellt",
    comparingMaterials: "Vergleich des PDF-Lebenslaufs mit Rolle, Standort und Präferenzen.",
    noReport: "Noch kein Bericht",
    runAnalysis: "Starte zuerst eine Analyse.",
    emptyResultsBody: "Lade PDF-Lebenslauf und Stellenbeschreibung auf der Analyse-Seite hoch.",
    backToAnalyzer: "Zurück zur Analyse",
  },
};

const compactUiTranslations = {
  it: ["Italiano", "Analizzatore", "Risultati", "Lingua", "Migliora la corrispondenza del CV prima di candidarti.", "Scarica report PDF"],
  pt: ["Português", "Analisador", "Resultados", "Idioma", "Melhore a compatibilidade do currículo antes de se candidatar.", "Baixar relatório PDF"],
  nl: ["Nederlands", "Analyzer", "Resultaten", "Taal", "Verbeter de match van je cv voordat je solliciteert.", "PDF-rapport downloaden"],
  sv: ["Svenska", "Analys", "Resultat", "Språk", "Förbättra ditt CV-match innan du söker.", "Ladda ner PDF-rapport"],
  pl: ["Polski", "Analizator", "Wyniki", "Język", "Popraw dopasowanie CV przed aplikacją.", "Pobierz raport PDF"],
  tr: ["Türkçe", "Analiz", "Sonuçlar", "Dil", "Başvurmadan önce özgeçmiş uyumunu iyileştir.", "PDF raporu indir"],
  hi: ["हिन्दी", "विश्लेषक", "परिणाम", "भाषा", "आवेदन करने से पहले अपना रिज्यूमे मैच सुधारें।", "PDF रिपोर्ट डाउनलोड करें"],
  zh: ["中文", "分析器", "结果", "语言", "申请前提升简历匹配度。", "下载 PDF 报告"],
  ja: ["日本語", "分析", "結果", "言語", "応募前に履歴書の適合度を高めましょう。", "PDF レポートをダウンロード"],
  ko: ["한국어", "분석기", "결과", "언어", "지원 전에 이력서 적합도를 개선하세요.", "PDF 보고서 다운로드"],
  ar: ["العربية", "المحلل", "النتائج", "اللغة", "حسّن مطابقة سيرتك الذاتية قبل التقديم.", "تنزيل تقرير PDF"],
};

function getUiCopy(language) {
  const compact = compactUiTranslations[language];
  const compactPack = compact
    ? {
        analyzer: compact[1],
        results: compact[2],
        language: compact[3],
        privateCareerClarity: compact[0],
        heroTitle: compact[4],
        downloadReport: compact[5],
        analyzeResume: compact[1],
        analysisResults: compact[2],
        smartJobRecommendations: language === "hi" ? "स्मार्ट नौकरी सुझाव" : uiTranslations.en.smartJobRecommendations,
      }
    : {};

  return {
    ...uiTranslations.en,
    ...(uiTranslations[language] ?? {}),
    ...(uiTranslationAugments[language] ?? {}),
    ...compactPack,
  };
}

const reportLexicon = {
  en: {
    headline: (role) => `Your resume can be strengthened for ${role}.`,
    verdictHigh: "You look competitive for this role. The next improvement is making the strongest evidence faster to scan.",
    verdictLow: "You may be close, but the resume needs clearer proof that your experience matches the exact job language.",
    signals: [
      "Important job signals are not obvious enough",
      "Impact evidence needs to be clearer",
      "Application risk signal",
    ],
    signalDetails: [
      (gaps) => `The job emphasizes ${gaps}, but those signals are weak or missing in the resume.`,
      "Recruiters need numbers, outcomes, or clear scope to compare candidates quickly.",
      "The resume should show the target-role fit in the first screen and strongest bullets.",
    ],
    actions: (gaps) => [
      `Add truthful proof for ${gaps} in your most recent experience.`,
      "Move the strongest matching keywords into the summary, skills, and recent role.",
      "Rewrite experience bullets with action, tool, scope, and outcome.",
      "Apply only when the first screen clearly matches the job requirements.",
    ],
    rewrite: (role, focus) => `Strengthened resume bullet for ${role}: show ${focus}, clear ownership, and a measurable outcome without inventing experience.`,
  },
  es: {
    headline: (role) => `Tu CV puede fortalecerse para ${role}.`,
    verdictHigh: "Tu perfil parece competitivo. El siguiente paso es hacer que la evidencia principal sea más fácil de revisar.",
    verdictLow: "Puedes estar cerca, pero el CV necesita pruebas más claras de que tu experiencia coincide con el puesto.",
    signals: ["Las señales clave del puesto no son suficientemente visibles", "El impacto necesita más claridad", "Señal de riesgo de solicitud"],
    signalDetails: [
      (gaps) => `El puesto enfatiza ${gaps}, pero esas señales están débiles o faltan en el CV.`,
      "Los reclutadores necesitan números, resultados o alcance claro para comparar candidatos rápidamente.",
      "El CV debe mostrar la compatibilidad con el puesto en la primera pantalla y en las viñetas principales.",
    ],
    actions: (gaps) => [
      `Agrega pruebas reales de ${gaps} en tu experiencia más reciente.`,
      "Mueve las palabras clave más importantes al resumen, habilidades y experiencia reciente.",
      "Reescribe viñetas con acción, herramienta, alcance y resultado.",
      "Postula solo cuando la primera pantalla del CV coincida claramente con el puesto.",
    ],
    rewrite: (role, focus) => `Viñeta fortalecida para ${role}: muestra ${focus}, responsabilidad clara y resultado medible sin inventar experiencia.`,
  },
  fr: {
    headline: (role) => `Votre CV peut être renforcé pour ${role}.`,
    verdictHigh: "Votre profil semble compétitif. Il faut surtout rendre les preuves principales plus rapides à lire.",
    verdictLow: "Vous êtes peut-être proche, mais le CV doit prouver plus clairement l'adéquation avec le poste.",
    signals: ["Les signaux clés du poste ne sont pas assez visibles", "L'impact doit être plus clair", "Signal de risque de candidature"],
    signalDetails: [
      (gaps) => `Le poste met l'accent sur ${gaps}, mais ces signaux sont faibles ou absents dans le CV.`,
      "Les recruteurs ont besoin de chiffres, résultats ou périmètre clair pour comparer rapidement.",
      "Le CV doit montrer l'adéquation avec le poste dès le premier écran et les meilleures puces.",
    ],
    actions: (gaps) => [
      `Ajoutez une preuve réelle de ${gaps} dans votre expérience la plus récente.`,
      "Placez les mots-clés les plus forts dans le résumé, les compétences et le rôle récent.",
      "Réécrivez les puces avec action, outil, périmètre et résultat.",
      "Postulez seulement lorsque le premier écran correspond clairement au poste.",
    ],
    rewrite: (role, focus) => `Phrase renforcée pour ${role} : montrez ${focus}, une responsabilité claire et un résultat mesurable sans inventer d'expérience.`,
  },
  de: {
    headline: (role) => `Dein Lebenslauf kann für ${role} gestärkt werden.`,
    verdictHigh: "Du wirkst für diese Rolle wettbewerbsfähig. Jetzt sollte der wichtigste Nachweis schneller erkennbar sein.",
    verdictLow: "Du bist vielleicht nah dran, aber der Lebenslauf braucht klarere Belege für die genaue Rollenpassung.",
    signals: ["Wichtige Job-Signale sind nicht sichtbar genug", "Wirkung und Ergebnisse müssen klarer werden", "Bewerbungsrisiko-Signal"],
    signalDetails: [
      (gaps) => `Die Stelle betont ${gaps}, aber diese Signale sind im Lebenslauf schwach oder fehlen.`,
      "Recruiter brauchen Zahlen, Ergebnisse oder klaren Umfang, um Kandidaten schnell zu vergleichen.",
      "Der Lebenslauf sollte die Passung zur Zielrolle im ersten Bildschirm und in den stärksten Bulletpoints zeigen.",
    ],
    actions: (gaps) => [
      `Füge echte Nachweise für ${gaps} in deiner neuesten Erfahrung hinzu.`,
      "Platziere die wichtigsten Keywords in Zusammenfassung, Skills und aktueller Rolle.",
      "Schreibe Bulletpoints mit Aktion, Tool, Umfang und Ergebnis um.",
      "Bewirb dich erst, wenn der erste Bildschirm klar zur Stelle passt.",
    ],
    rewrite: (role, focus) => `Stärkerer Bulletpoint für ${role}: Zeige ${focus}, klare Verantwortung und ein messbares Ergebnis ohne erfundene Erfahrung.`,
  },
};

function localizeReport(report, language) {
  const lexicon = reportLexicon[language] ?? reportLexicon.en;
  const role = report.targetTitle ?? "target role";
  const gaps = (report.missingKeywords?.slice(0, 3) ?? []).join(", ") || "the target keywords";
  const focus = [...(report.matchedKeywords ?? []), ...(report.missingKeywords ?? [])].slice(0, 3).join(", ") || "the target requirements";
  const riskSignal = report.signals?.[2] ?? {};

  return {
    ...report,
    headline: lexicon.headline(role),
    verdict: report.fitScore >= 78 ? lexicon.verdictHigh : lexicon.verdictLow,
    signals: [
      {
        ...(report.signals?.[0] ?? {}),
        title: lexicon.signals[0],
        detail: lexicon.signalDetails[0](gaps),
      },
      {
        ...(report.signals?.[1] ?? {}),
        title: lexicon.signals[1],
        detail: lexicon.signalDetails[1],
      },
      {
        ...riskSignal,
        title: `${riskSignal.confidence ?? "Medium"} ${lexicon.signals[2]}`,
        detail: lexicon.signalDetails[2],
      },
    ],
    actions: lexicon.actions(gaps),
    rewrite: lexicon.rewrite(role, focus),
  };
}

const locationOptions = [
  "Remote",
  "Hybrid",
  "United States",
  "Canada",
  "United Kingdom",
  "Germany",
  "France",
  "Spain",
  "Italy",
  "Netherlands",
  "Sweden",
  "Switzerland",
  "Austria",
  "India",
  "Australia",
  "Singapore",
  "United Arab Emirates",
  "California",
  "Texas",
  "New York",
  "Florida",
  "Washington",
  "Ontario",
  "Quebec",
  "British Columbia",
  "Alberta",
  "England",
  "Scotland",
  "Bavaria",
  "Berlin",
  "Hesse",
  "North Rhine-Westphalia",
  "Ile-de-France",
  "Catalonia",
  "New South Wales",
  "Victoria",
  "Bangalore",
  "Berlin",
  "Boston",
  "Bristol",
  "Brussels",
  "Calgary",
  "Cambridge",
  "Chicago",
  "Cologne",
  "Copenhagen",
  "Delhi",
  "Dubai",
  "Dublin",
  "Frankfurt",
  "Hamburg",
  "Hyderabad",
  "London",
  "Los Angeles",
  "Madrid",
  "Manchester",
  "Melbourne",
  "Mexico City",
  "Miami",
  "Montreal",
  "Mumbai",
  "Munich",
  "New York",
  "Paris",
  "Pune",
  "San Diego",
  "San Francisco",
  "San Jose",
  "Seattle",
  "Singapore",
  "Stockholm",
  "Sydney",
  "Tokyo",
  "Toronto",
  "Vancouver",
  "Vienna",
  "Warsaw",
  "Zurich",
];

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

function getScoreLevel(score) {
  if (score >= 78) return "high";
  if (score >= 55) return "medium";
  return "low";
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

function createReport({
  mode,
  resume,
  jobDescription,
  resumeFileName,
  targetLocation = "",
  workPreferences = "",
}) {
  const selectedMode = modes.find((item) => item.id === mode) ?? modes[0];
  const resumeTerms = findTerms(resume);
  const jobTerms = findTerms(jobDescription);
  const jobTermKeys = new Set(jobTerms.map((term) => term.key));
  const resumeTermKeys = new Set(resumeTerms.map((term) => term.key));
  const matchedTerms = jobTerms.filter((term) => resumeTermKeys.has(term.key));
  const missingTerms = jobTerms.filter((term) => !resumeTermKeys.has(term.key));
  const matchRatio = jobTerms.length ? matchedTerms.length / jobTerms.length : 0.45;
  const impactReady = hasImpact(resume);
  const optionalContext = Boolean(targetLocation.trim() || workPreferences.trim());
  const fitScore = clampScore(42 + matchRatio * 38 + (impactReady ? 9 : 0) + (optionalContext ? 4 : 0));
  const strongestTerms = matchedTerms.map((term) => term.label);
  const missingLabels = missingTerms.map((term) => term.label);
  const fallbackMissing = ["Recent measurable impact", "Exact role keywords", "Clear scope of ownership"];
  const gaps = (missingLabels.length ? missingLabels : fallbackMissing).slice(0, 5);
  const strengths = [
    ...strongestTerms.slice(0, 4),
    impactReady ? "Measurable achievement" : "",
    optionalContext ? "Useful application context" : "",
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
      optionalContext,
      jobSignalsFound: jobTermKeys.size,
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

function createJobSearchProfile({ jobDescription = "", targetLocation = "", workPreferences = "" }) {
  const jobTerms = findTerms(jobDescription).map((term) => term.label);
  const skills = [...new Set(jobTerms)].slice(0, 7);
  const title = inferJobTitle(jobDescription, skills);
  const location = inferLocation(jobDescription, targetLocation, workPreferences);
  const remote = /remote/i.test(`${jobDescription} ${workPreferences} ${location}`);
  const companies = extractCompanyNames(jobDescription);
  const query = title || "career opportunity";
  const techIntent = /software|developer|engineer|frontend|front end|backend|full stack|react|javascript|typescript|data|devops|api|dashboard/i.test(
    `${title} ${jobDescription}`,
  );

  return {
    title,
    skills,
    location,
    remote,
    companies,
    query,
    techIntent,
    encodedQuery: encodeQuery(query),
    encodedLocation: encodeQuery(location),
    slugQuery: slugifyJobQuery(query),
  };
}

function createJobRecommendations({ jobDescription = "", targetLocation = "", workPreferences = "" }) {
  const profile = createJobSearchProfile({ jobDescription, targetLocation, workPreferences });
  const locationLabel = profile.location ? ` in ${profile.location}` : "";
  const reason = profile.skills.length
    ? `Matches role keywords from the job description: ${profile.skills.slice(0, 3).join(", ")}.`
    : `Uses the extracted role title "${profile.title}" instead of the full job-description sentence.`;

  const links = [
    {
      platform: "LinkedIn",
      type: "Job board",
      title: `${profile.title} openings${locationLabel}`,
      description: reason,
      url: `https://www.linkedin.com/jobs/search/?keywords=${profile.encodedQuery}&location=${profile.encodedLocation}`,
    },
    {
      platform: "Indeed",
      type: "Job board",
      title: `${profile.title} listings${locationLabel}`,
      description: "Broad search across active postings and quick-apply roles.",
      url: `https://www.indeed.com/jobs?q=${profile.encodedQuery}&l=${profile.encodedLocation}`,
    },
    {
      platform: "Glassdoor",
      type: "Job board",
      title: `${profile.title} roles with company context`,
      description: "Useful when compensation, reviews, and company context matter.",
      url: `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${profile.encodedQuery}&locKeyword=${profile.encodedLocation}`,
    },
    {
      platform: "ZipRecruiter",
      type: "Job board",
      title: `${profile.title} fast-apply matches`,
      description: "Good for broad application volume and nearby roles.",
      url: `https://www.ziprecruiter.com/jobs-search?search=${profile.encodedQuery}&location=${profile.encodedLocation}`,
    },
    {
      platform: "SimplyHired",
      type: "Job board",
      title: `${profile.title} broad-market listings`,
      description: "Reliable broad search for local and regional job listings.",
      url: `https://www.simplyhired.com/search?q=${profile.encodedQuery}&l=${profile.encodedLocation}`,
    },
    {
      platform: "Wellfound",
      type: "Startup board",
      title: `${profile.title} startup roles`,
      description: "Useful for startup, SaaS, product, and technology companies.",
      url: `https://wellfound.com/jobs?keyword=${profile.encodedQuery}&location=${profile.encodedLocation}`,
    },
    {
      platform: "Monster",
      type: "Search",
      title: `${profile.title} Monster listings`,
      description: "Uses a search-backed Monster query to avoid empty job-board pages.",
      url: `https://www.google.com/search?q=${encodeQuery(`${profile.query} jobs ${profile.location} site:monster.com/jobs`)}`,
    },
    {
      platform: "Google Jobs",
      type: "Search",
      title: `${profile.title} aggregated openings`,
      description: "Searches across job boards, company pages, and application systems.",
      url: `https://www.google.com/search?q=${encodeQuery(`${profile.query} jobs ${profile.location}`)}`,
    },
  ];

  if (profile.techIntent) {
    links.push(
      {
        platform: "Dice",
        type: "Search",
        title: `${profile.title} technical listings`,
        description: "Search-backed technical job listings for engineering and data roles.",
        url: `https://www.google.com/search?q=${encodeQuery(`${profile.query} ${profile.location} site:dice.com/jobs`)}`,
      },
      {
        platform: "Built In",
        type: "Search",
        title: `${profile.title} startup and tech-company roles`,
        description: "Search-backed startup and technology company listings.",
        url: `https://www.google.com/search?q=${encodeQuery(`${profile.query} ${profile.location} site:builtin.com/jobs`)}`,
      },
    );
  }

  if (profile.remote) {
    links.push(
      {
        platform: "Remote OK",
        type: "Remote board",
        title: `Remote ${profile.title} roles`,
        description: "Remote-first listings aligned with the user's preference.",
        url: `https://remoteok.com/remote-${profile.slugQuery || "jobs"}-jobs`,
      },
      {
        platform: "We Work Remotely",
        type: "Remote board",
        title: `Remote ${profile.title} applications`,
        description: "Remote roles from distributed teams and SaaS companies.",
        url: `https://weworkremotely.com/remote-jobs/search?term=${profile.encodedQuery}`,
      },
    );
  }

  profile.companies.forEach((company) => {
    links.push({
      platform: `${company} Careers`,
      type: "Company careers",
      title: `${profile.title} roles at ${company}`,
      description: "Direct company-careers search inferred from the job description.",
      url: `https://www.google.com/search?q=${encodeQuery(`${company} careers ${profile.title} ${profile.location}`)}`,
    });
  });

  links.push({
    platform: "Greenhouse / Lever",
    type: "Company ATS",
    title: `${profile.title} roles on company ATS pages`,
    description: "Searches common company application systems for direct postings.",
    url: `https://www.google.com/search?q=${encodeQuery(`(${profile.query}) (site:greenhouse.io OR site:lever.co) ${profile.location}`)}`,
  });

  return links
    .filter(hasValidJobUrl)
    .slice(0, 12)
    .map((job) => ({
      ...job,
      role: profile.title,
      location: profile.location || "Any location",
      availability: "Live search link",
    }));
}

function formatReportText(report) {
  return [
    "Why Was I Rejected? AI Analyzer",
    report.sourceFile ? `Resume file: ${report.sourceFile}` : null,
    `${report.fitScore}% fit`,
    "",
    report.headline,
    report.verdict,
    "",
    "Top Signals:",
    ...report.signals.map((signal) => `- ${signal.title} (${signal.confidence}): ${signal.detail}`),
    "",
    "Strengths:",
    ...report.strengths.map((strength) => `- ${strength}`),
    "",
    "Gaps To Fix:",
    ...report.gaps.map((gap) => `- ${gap}`),
    "",
    "Next Actions:",
    ...report.actions.map((action, index) => `${index + 1}. ${action}`),
    "",
    "Stronger Resume Bullet:",
    report.rewrite,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

function createReportPdfBlob(report, copy) {
  const plainReport = formatReportText(report);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (height = 40) => {
    if (y + height > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addText = (text, { size = 10, style = "normal", color = [71, 85, 105], gap = 10 } = {}) => {
    ensureSpace(size * 2 + gap);
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(String(text), contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * (size + 4) + gap;
  };

  const addSection = (title, items = []) => {
    ensureSpace(58);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin - 8, y - 16, contentWidth + 16, 30, 8, 8, "F");
    addText(title, { size: 13, style: "bold", color: [17, 17, 17], gap: 16 });
    items.filter(Boolean).forEach((item) => addText(`• ${item}`, { size: 10, gap: 7 }));
    y += 8;
  };

  doc.setFillColor(37, 99, 235);
  doc.roundedRect(margin, y, 54, 54, 14, 14, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("WR", margin + 15, y + 34);
  doc.setTextColor(17, 17, 17);
  doc.setFontSize(20);
  doc.text("Why Was I Rejected? AI Analyzer", margin + 70, y + 20);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text("Professional resume match and ATS improvement report", margin + 70, y + 40);
  y += 82;

  const riskSignal = report.signals.find((signal) => /risk|rejection/i.test(signal.title)) ?? report.signals[0];

  doc.setFillColor(239, 246, 255);
  doc.roundedRect(margin, y, contentWidth, 86, 16, 16, "F");
  doc.setFont("helvetica", "bold");
  doc.setTextColor(37, 99, 235);
  doc.setFontSize(34);
  doc.text(`${report.fitScore}%`, margin + 18, y + 50);
  doc.setFontSize(12);
  doc.setTextColor(17, 17, 17);
  doc.text(copy.fitScore, margin + 18, y + 70);
  doc.setFontSize(14);
  doc.text(riskSignal?.title ?? "Application risk signal", margin + 150, y + 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(doc.splitTextToSize(riskSignal?.detail ?? report.verdict, contentWidth - 170), margin + 150, y + 50);
  y += 112;

  addText(report.headline, { size: 18, style: "bold", color: [17, 17, 17], gap: 8 });
  addText(report.verdict, { size: 11, gap: 20 });
  addSection("Improvement suggestions", report.actions);
  addSection("Job match analysis", report.signals.map((signal) => `${signal.confidence}: ${signal.title} - ${signal.detail}`));
  addSection("Recommended keywords", [...report.matchedKeywords, ...report.missingKeywords].slice(0, 10));
  addSection("Strengths", report.strengths);
  addSection("Gaps to fix", report.gaps);
  addSection("Stronger resume bullet", [report.rewrite]);

  doc.setProperties({
    title: "Resume Match Analysis Report",
    subject: "ATS resume score, risk signal, recommendations, and keywords",
    keywords: plainReport.slice(0, 180),
  });

  return doc.output("blob");
}

const MAX_RESUME_EDITS = 8;

function detectResumeLanguage(value) {
  const text = value.toLowerCase();

  if (/[\u0900-\u097f]/.test(value)) return "hi";

  const countMarkers = (markers) => markers.reduce((score, marker) => score + (new RegExp(`\\b${marker}\\b`, "i").test(text) ? 1 : 0), 0);
  const scores = {
    de: countMarkers([
      "und",
      "mit",
      "der",
      "die",
      "das",
      "lebenslauf",
      "berufserfahrung",
      "ausbildung",
      "kenntnisse",
      "faehigkeiten",
      "fähigkeiten",
    ]),
    fr: countMarkers([
      "avec",
      "formation",
      "competences",
      "compétences",
      "projets",
      "diplome",
      "diplôme",
      "professionnel",
      "realise",
      "réalisé",
    ]),
    es: countMarkers([
      "con",
      "experiencia",
      "educacion",
      "educación",
      "habilidades",
      "proyectos",
      "profesional",
      "desarrolle",
      "desarrollé",
      "resumen",
    ]),
  };

  const [bestLanguage, bestScore] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  if (bestScore >= 2) return bestLanguage;

  return "en";
}

function extractResumeLines(resumeText) {
  return resumeText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function getRoleKeywords(report) {
  return [...new Set([...(report.matchedKeywords ?? []), ...(report.missingKeywords ?? [])])]
    .filter(Boolean)
    .slice(0, 6);
}

function buildResumeEditPlan(report, resumeText = "", resumeLanguage = "en") {
  const roleKeywords = getRoleKeywords(report);
  const resumeLines = extractResumeLines(resumeText);
  const roleTitle = report.targetTitle ?? "target role";
  const languageNote =
    resumeLanguage === "en"
      ? "Uses only the resume's existing facts and the target job requirements."
      : "Keeps the rewrite in the uploaded resume language and preserves the candidate's real background.";

  return [
    {
      id: "summary",
      title: "Rewrite resume summary / overview",
      target: "Summary, profile, or first professional overview line",
      replacement: roleKeywords.length
        ? `Refocus the summary toward ${roleTitle} and the strongest truthful signals: ${roleKeywords.slice(0, 3).join(", ")}.`
        : `Refocus the summary toward ${roleTitle} while preserving the candidate's real background.`,
      reason: languageNote,
      applied: false,
    },
    {
      id: "experience",
      title: "Rewrite work experience bullets",
      target: "Relevant work experience bullets across the resume",
      replacement: "Rewrite relevant bullets to show action, scope, tools, and outcome without adding fake metrics or companies.",
      reason: "Turns responsibilities into role-aligned evidence without inventing new employers, dates, or metrics.",
      applied: false,
    },
    {
      id: "skills",
      title: "Optimize skills and ATS keywords",
      target: "Skills, tools, technologies, and competency lines",
      replacement: roleKeywords.length
        ? `Merge truthful ATS keywords into the skills section: ${roleKeywords.join(" | ")}`
        : "Clean the skills section and keep only truthful role-relevant capabilities.",
      reason: "Improves ATS matching while keeping skills truthful.",
      applied: false,
    },
    {
      id: "projects",
      title: "Sharpen project descriptions",
      target: "Project lines and portfolio bullets",
      replacement: "For projects, clarify what was built, which tools were used, and why it matters for the target role.",
      reason: "Makes projects easier to compare against the job description.",
      applied: false,
    },
    {
      id: "education",
      title: "Adjust education only if useful",
      target: "Education, certifications, coursework, or credentials",
      replacement: "Keep degrees unchanged; emphasize relevant coursework, certifications, or academic focus only when present.",
      reason: "Avoids changing education unless it supports the role.",
      applied: false,
    },
    {
      id: "coverage",
      title: "Full-resume coverage check",
      target: `${resumeLines.length} extracted resume line${resumeLines.length === 1 ? "" : "s"}`,
      replacement: "Apply improvements across summary, skills, experience, projects, education, and ATS keywords where matching lines exist.",
      reason: "Ensures the resume reads like a full rewrite rather than an added note.",
      applied: false,
    },
  ];
}

function isHeadingLine(text) {
  const clean = text.replace(/[^a-zA-Z\s/&-]/g, "").trim();
  return clean.length > 2 && clean.length < 34 && clean === clean.toUpperCase();
}

function isContactLine(text) {
  return /@|https?:|linkedin|github|\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/i.test(text);
}

function isUsefulResumeLine(line) {
  const text = line.text.trim();
  if (text.length < 24 || isHeadingLine(text) || isContactLine(text)) return false;

  return (
    /^[-•*]/.test(text) ||
    /\b(aspiring|built|led|created|developed|managed|improved|launched|designed|implemented|collaborated|owned|optimized|delivered|debugged|tested|maintained|wrote|supported|reduced|increased)\b/i.test(
      text,
    ) ||
    text.length > 48
  );
}

function isSkillLine(line) {
  const text = line.text.trim();
  return (
    text.length > 18 &&
    text.length < 160 &&
    !isContactLine(text) &&
    (/skills|technologies|tools|competencies/i.test(text) || (text.match(/[|,]/g)?.length ?? 0) >= 3)
  );
}

function isProjectLine(line) {
  return /\b(project|projects|portfolio|built|created|developed|launched|prototype|application|system|website)\b/i.test(line.text);
}

function isEducationLine(line) {
  return /\b(education|university|college|degree|bachelor|master|certification|coursework|diploma)\b/i.test(line.text);
}

function getLineSection(line, index, seenSummary) {
  const text = line.text.trim();

  if (isSkillLine(line)) return "skills";
  if (isEducationLine(line)) return "education";
  if (isProjectLine(line) && !/^[-•*]/.test(text)) return "projects";
  if (!seenSummary && index < 14 && isUsefulResumeLine(line) && !/^[-•*]/.test(text)) return "summary";
  if (isUsefulResumeLine(line)) return "experience";

  return "";
}

function normalizeBulletPrefix(text) {
  const match = text.match(/^([-•*]\s*)/);
  return match ? match[1] : "";
}

function cleanResumeLine(text) {
  return text.replace(/^[-•*]\s*/, "").replace(/\s+/g, " ").replace(/[.;]\s*$/, "").trim();
}

function getLocalizedResumePhrases(language) {
  const phrases = {
    en: {
      summary: (role, keywords) => `positioned for ${role} roles with stronger emphasis on ${keywords}, ownership, and measurable impact`,
      experience: (role, keywords) => `aligned with ${role} requirements${keywords ? `, including ${keywords}` : ""}, showing clearer ownership, scope, and outcome`,
      skillsPrefix: "Skills",
      projects: (role) => `with clearer scope, tools, outcome, and relevance to ${role}`,
      education: (role) => `with relevant coursework, systems focus, or credentials highlighted for ${role} where accurate`,
      fallback: (role) => `refined for ${role} while preserving the original facts`,
    },
    es: {
      summary: (role, keywords) => `orientado a puestos de ${role} con mayor enfasis en ${keywords}, responsabilidad e impacto medible`,
      experience: (role, keywords) => `alineado con los requisitos de ${role}${keywords ? `, incluyendo ${keywords}` : ""}, mostrando responsabilidad, alcance y resultado`,
      skillsPrefix: "Habilidades",
      projects: (role) => `con alcance, herramientas, resultado y relevancia mas claros para ${role}`,
      education: (role) => `con cursos, certificaciones o credenciales relevantes para ${role} solo cuando sean reales`,
      fallback: (role) => `mejorado para ${role} preservando los datos originales`,
    },
    fr: {
      summary: (role, keywords) => `oriente vers des postes de ${role} avec un accent plus clair sur ${keywords}, la responsabilite et l'impact mesurable`,
      experience: (role, keywords) => `aligne avec les exigences de ${role}${keywords ? `, dont ${keywords}` : ""}, avec responsabilite, perimetre et resultat plus clairs`,
      skillsPrefix: "Competences",
      projects: (role) => `avec un perimetre, des outils, un resultat et une pertinence plus clairs pour ${role}`,
      education: (role) => `avec les cours, certifications ou diplomes pertinents pour ${role} uniquement s'ils sont reels`,
      fallback: (role) => `ameliore pour ${role} tout en preservant les faits originaux`,
    },
    de: {
      summary: (role, keywords) => `ausgerichtet auf ${role}-Rollen mit staerkerem Fokus auf ${keywords}, Verantwortung und messbare Wirkung`,
      experience: (role, keywords) => `an ${role}-Anforderungen ausgerichtet${keywords ? `, einschliesslich ${keywords}` : ""}, mit klarerer Verantwortung, Umfang und Ergebnis`,
      skillsPrefix: "Kenntnisse",
      projects: (role) => `mit klarerem Umfang, Tools, Ergebnis und Bezug zu ${role}`,
      education: (role) => `mit relevanten Kursen, Zertifikaten oder Schwerpunkten fuer ${role}, sofern zutreffend`,
      fallback: (role) => `fuer ${role} verbessert, ohne die urspruenglichen Fakten zu veraendern`,
    },
    hi: {
      summary: (role, keywords) => `${role} भूमिकाओं के लिए ${keywords}, जिम्मेदारी और मापने योग्य प्रभाव पर अधिक जोर`,
      experience: (role, keywords) => `${role} आवश्यकताओं${keywords ? ` और ${keywords}` : ""} के अनुरूप, जिम्मेदारी, दायरा और परिणाम अधिक स्पष्ट`,
      skillsPrefix: "कौशल",
      projects: (role) => `${role} के लिए दायरा, टूल्स, परिणाम और प्रासंगिकता अधिक स्पष्ट`,
      education: (role) => `${role} के लिए वास्तविक संबंधित coursework, certifications या credentials पर जोर`,
      fallback: (role) => `${role} के लिए बेहतर, मूल तथ्यों को बनाए रखते हुए`,
    },
  };

  return phrases[language] ?? phrases.en;
}

function createReplacementForLine({ line, section, report, resumeLanguage }) {
  const original = cleanResumeLine(line.text);
  const prefix = normalizeBulletPrefix(line.text);
  const roleKeywords = getRoleKeywords(report);
  const topKeywords = roleKeywords.slice(0, 3).join(", ");
  const roleTitle = report.targetTitle ?? "target role";
  const phrases = getLocalizedResumePhrases(resumeLanguage);

  if (section === "summary") {
    return `${original}; ${phrases.summary(roleTitle, topKeywords || roleTitle)}.`;
  }

  if (section === "skills") {
    const existing = original.replace(/^skills\s*[:-]\s*/i, "");
    const merged = [...new Set([...existing.split(/[,|]/).map((item) => item.trim()).filter(Boolean), ...roleKeywords])];
    return `${phrases.skillsPrefix}: ${merged.slice(0, 14).join(" | ")}`;
  }

  if (section === "projects") {
    return `${prefix}${original}; ${phrases.projects(roleTitle)}.`;
  }

  if (section === "education") {
    return `${original}; ${phrases.education(roleTitle)}.`;
  }

  if (section === "experience") {
    return `${prefix}${original}; ${phrases.experience(roleTitle, topKeywords)}.`;
  }

  return `${prefix}${original}; ${phrases.fallback(roleTitle)}.`;
}

function normalizeLineText(parts) {
  return parts
    .map((part) => part.text.trim())
    .filter(Boolean)
    .join(" ")
    .replace(/\s+([,.:;])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function getPageTextLines(pageNumber, textContent, viewport) {
  const parts = textContent.items
    .map((item) => {
      const transform = pdfjsLib.Util.transform(viewport.transform, item.transform);
      const fontHeight = Math.max(6, Math.hypot(transform[2], transform[3]) || item.height || 10);
      const x = transform[4];
      const y = transform[5] - fontHeight;

      return {
        text: item.str ?? "",
        x,
        y,
        width: item.width ?? 0,
        height: fontHeight,
      };
    })
    .filter((item) => item.text.trim());

  const rows = [];
  const sorted = [...parts].sort((a, b) => a.y - b.y || a.x - b.x);

  for (const part of sorted) {
    const previous = rows[rows.length - 1];
    const threshold = Math.max(3, part.height * 0.45);

    if (previous && Math.abs(previous.y - part.y) <= threshold) {
      previous.parts.push(part);
      previous.y = Math.min(previous.y, part.y);
      previous.height = Math.max(previous.height, part.height);
    } else {
      rows.push({
        pageNumber,
        y: part.y,
        height: part.height,
        parts: [part],
      });
    }
  }

  return rows
    .map((row) => {
      const rowParts = row.parts.sort((a, b) => a.x - b.x);
      const left = Math.min(...rowParts.map((part) => part.x));
      const right = Math.max(...rowParts.map((part) => part.x + part.width));

      return {
        pageNumber: row.pageNumber,
        text: normalizeLineText(rowParts),
        x: left,
        y: row.y,
        width: Math.max(120, right - left),
        height: row.height,
      };
    })
    .filter((line) => line.text);
}

function selectResumeTargets(lines, editPlan, report, resumeLanguage) {
  const targets = [];
  const targetLineKeys = new Set();
  const countsBySection = {
    summary: 0,
    experience: 0,
    skills: 0,
    projects: 0,
    education: 0,
  };
  let seenSummary = false;

  lines.forEach((line, index) => {
    if (targets.length >= MAX_RESUME_EDITS) return;

    const section = getLineSection(line, index, seenSummary);
    if (!section) return;

    if (section === "summary") {
      seenSummary = true;
    }

    if (section === "experience" && countsBySection.experience >= 4) return;
    if (section !== "experience" && countsBySection[section] >= 1) return;

    const replacement = createReplacementForLine({ line, section, report, resumeLanguage });
    if (!replacement || replacement === line.text.trim()) return;

    countsBySection[section] += 1;
    const plan = editPlan.find((edit) => edit.id === section) ?? editPlan.find((edit) => edit.id === "coverage");
    const lineKey = `${line.pageNumber}-${Math.round(line.x)}-${Math.round(line.y)}`;

    targets.push({
      line,
      editId: `${line.pageNumber}-${section}-${countsBySection[section]}`,
      planId: plan?.id ?? section,
      replacement,
    });
    targetLineKeys.add(lineKey);
  });

  const appliedPlanIds = new Set(targets.map((target) => target.planId));
  const fallbackSections = editPlan
    .map((edit) => edit.id)
    .filter((id) => id !== "coverage" && !appliedPlanIds.has(id));
  const fallbackLines = lines.filter((line) => {
    const text = line.text.trim();
    const lineKey = `${line.pageNumber}-${Math.round(line.x)}-${Math.round(line.y)}`;
    return text.length >= 24 && !targetLineKeys.has(lineKey) && !isHeadingLine(text) && !isContactLine(text);
  });

  fallbackSections.forEach((section, index) => {
    if (targets.length >= MAX_RESUME_EDITS) return;
    const line = fallbackLines[index];
    if (!line) return;

    const replacement = createReplacementForLine({ line, section, report, resumeLanguage });
    if (!replacement || replacement === line.text.trim()) return;

    targets.push({
      line,
      editId: `${line.pageNumber}-${section}-fallback-${index + 1}`,
      planId: section,
      replacement,
    });
  });

  return targets;
}

function sampleCanvasColor(canvas, x, y, scale) {
  const context = canvas.getContext("2d");
  if (!context) return [255, 255, 255];
  const sampleX = Math.max(0, Math.min(canvas.width - 1, Math.round(x * scale)));
  const sampleY = Math.max(0, Math.min(canvas.height - 1, Math.round(y * scale)));
  const [red, green, blue] = context.getImageData(sampleX, sampleY, 1, 1).data;
  return [red, green, blue];
}

function drawResumeEdit({ doc, canvas, pageWidth, target, replacement, scale }) {
  const maxWidth = Math.min(pageWidth - target.line.x - 32, Math.max(target.line.width, pageWidth * 0.52));
  const fontSize = Math.max(8, Math.min(10.5, target.line.height * 0.82));
  const wrapped = doc.splitTextToSize(replacement, maxWidth).slice(0, 3);
  const lineHeight = fontSize * 1.26;
  const padding = 3;
  const coverHeight = Math.max(target.line.height + padding * 2, wrapped.length * lineHeight + padding * 2);
  const [red, green, blue] = sampleCanvasColor(
    canvas,
    Math.max(0, target.line.x - 8),
    target.line.y + target.line.height + 3,
    scale,
  );

  doc.setFillColor(red, green, blue);
  doc.rect(target.line.x - padding, target.line.y - padding, maxWidth + padding * 2, coverHeight, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(fontSize);
  doc.setTextColor(17, 17, 17);
  wrapped.forEach((line, index) => {
    doc.text(line, target.line.x, target.line.y + fontSize + index * lineHeight);
  });
}

async function createLayoutPreservingResumePdf({ file, report, resumeText }) {
  if (!file) {
    throw new Error("Upload a PDF resume before changing it.");
  }

  const resumeLanguage = detectResumeLanguage(resumeText);
  const editPlan = buildResumeEditPlan(report, resumeText, resumeLanguage);
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
  const renderScale = 2;
  let doc;
  const appliedEditIds = new Set();
  const appliedPlanIds = new Set();

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const renderViewport = page.getViewport({ scale: renderScale });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const orientation = baseViewport.width > baseViewport.height ? "landscape" : "portrait";

    if (!context) {
      throw new Error("Canvas rendering is not available in this browser.");
    }

    canvas.width = Math.ceil(renderViewport.width);
    canvas.height = Math.ceil(renderViewport.height);

    await page.render({ canvasContext: context, viewport: renderViewport }).promise;

    if (!doc) {
      doc = new jsPDF({
        orientation,
        unit: "pt",
        format: [baseViewport.width, baseViewport.height],
        compress: true,
      });
    } else {
      doc.addPage([baseViewport.width, baseViewport.height], orientation);
    }

    doc.addImage(
      canvas.toDataURL("image/jpeg", 0.95),
      "JPEG",
      0,
      0,
      baseViewport.width,
      baseViewport.height,
    );

    if (appliedEditIds.size < MAX_RESUME_EDITS) {
      const textContent = await page.getTextContent();
      const lines = getPageTextLines(pageNumber, textContent, baseViewport);
      const targets = selectResumeTargets(lines, editPlan, report, resumeLanguage).filter(
        (target) => !appliedEditIds.has(target.editId) && (target.planId === "experience" || !appliedPlanIds.has(target.planId)),
      );

      for (const target of targets) {
        if (appliedEditIds.size >= MAX_RESUME_EDITS) break;
        drawResumeEdit({
          doc,
          canvas,
          pageWidth: baseViewport.width,
          target,
          replacement: target.replacement,
          scale: renderScale,
        });
        appliedEditIds.add(target.editId);
        appliedPlanIds.add(target.planId);
      }
    }
  }

  const edits = editPlan.map((edit) => ({
    ...edit,
    applied: appliedPlanIds.has(edit.id) || (edit.id === "coverage" && appliedEditIds.size > 0),
  }));

  return {
    blob: doc.output("blob"),
    edits,
    appliedCount: appliedEditIds.size,
    pageCount: pdf.numPages,
    resumeLanguage,
  };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function decodePdfLiteral(value) {
  let output = "";

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];

    if (char !== "\\") {
      output += char;
      continue;
    }

    const next = value[index + 1];
    if (!next) continue;

    const replacements = {
      n: "\n",
      r: "\r",
      t: "\t",
      b: "\b",
      f: "\f",
      "(": "(",
      ")": ")",
      "\\": "\\",
    };

    if (replacements[next]) {
      output += replacements[next];
      index += 1;
      continue;
    }

    if (/[0-7]/.test(next)) {
      const match = value.slice(index + 1).match(/^[0-7]{1,3}/);
      if (match) {
        output += String.fromCharCode(Number.parseInt(match[0], 8));
        index += match[0].length;
      }
    } else {
      output += next;
      index += 1;
    }
  }

  return output;
}

function decodeHexString(value) {
  const clean = value.replace(/\s/g, "");
  if (clean.length < 2 || clean.length % 2 !== 0) return "";
  const bytes = clean.match(/.{1,2}/g)?.map((pair) => Number.parseInt(pair, 16)) ?? [];

  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    let output = "";
    for (let index = 2; index < bytes.length; index += 2) {
      output += String.fromCharCode((bytes[index] << 8) + (bytes[index + 1] ?? 0));
    }
    return output;
  }

  return String.fromCharCode(...bytes);
}

function normalizeExtractedText(value) {
  const printable = value
    .split("")
    .map((char) => {
      const code = char.charCodeAt(0);
      return code === 9 || code === 10 || code === 13 || code >= 32 ? char : " ";
    })
    .join("");

  return printable
    .replace(/\\r/g, "\n")
    .replace(/[^\S\r\n]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function extractPdfText(file) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const header = String.fromCharCode(...bytes.slice(0, 5));

  if (header !== "%PDF-") {
    throw new Error("Only PDF files are supported.");
  }

  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.slice(index, index + chunkSize));
  }

  const pieces = [];
  const literalPattern = /\((?:\\.|[^\\)])*\)/g;
  const hexPattern = /<([0-9a-fA-F\s]{8,})>/g;
  let match;

  while ((match = literalPattern.exec(binary)) !== null) {
    const text = decodePdfLiteral(match[0].slice(1, -1));
    if (/\p{L}{2}/u.test(text)) {
      pieces.push(text);
    }
  }

  while ((match = hexPattern.exec(binary)) !== null) {
    const text = decodeHexString(match[1]);
    if (/\p{L}{2}/u.test(text)) {
      pieces.push(text);
    }
  }

  return normalizeExtractedText(pieces.join(" "));
}

function getInitialPage() {
  return window.location.pathname === "/results" ? "results" : "analyzer";
}

function TopBar({ page, language, copy, onLanguageChange, onNavigateHome }) {
  return (
    <header className="topbar">
      <button className="brand-mark" type="button" onClick={onNavigateHome} aria-label="Go to analyzer">
        <span>WR</span>
        <div>
          <strong>Why Was I Rejected?</strong>
          <small>AI Analyzer</small>
        </div>
      </button>
      <nav className="topbar__nav" aria-label="App navigation">
        <button type="button" className={page === "analyzer" ? "nav-pill nav-pill--active" : "nav-pill"} onClick={onNavigateHome}>
          {copy.analyzer}
        </button>
        <span className={page === "results" ? "nav-pill nav-pill--active" : "nav-pill"}>{copy.results}</span>
      </nav>
      <label className="language-select">
        <span>{copy.language}</span>
        <select value={language} onChange={(event) => onLanguageChange(event.target.value)}>
          {languageOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}

function ModeSelector({ selectedMode, copy, onSelect }) {
  const localizedModes = modes.map((mode) => ({
    ...mode,
    title: copy[`mode_${mode.id}_title`] ?? mode.title,
    description: copy[`mode_${mode.id}_description`] ?? mode.description,
  }));

  return (
    <section className="mode-grid" aria-label="Analysis mode">
      {localizedModes.map((mode) => (
        <button
          aria-pressed={selectedMode === mode.id}
          className={selectedMode === mode.id ? "mode-card mode-card--active" : "mode-card"}
          key={mode.id}
          type="button"
          onClick={() => onSelect(mode.id)}
        >
          <span>{mode.title}</span>
          <p>{mode.description}</p>
        </button>
      ))}
    </section>
  );
}

function ResumeUploadCard({
  resumeFile,
  resumeText,
  isExtracting,
  resumeStatus,
  copy,
  onUpload,
  onRemove,
}) {
  const inputRef = useRef(null);
  const resumeReady = resumeText.trim().length >= MINIMUM_CHARACTERS;

  return (
    <section className={resumeReady ? "upload-card upload-card--ready" : "upload-card"}>
      <div className="upload-card__top">
        <div>
          <p className="eyebrow">{copy.resumePdf}</p>
          <h2>{copy.uploadResume}</h2>
          <p>{copy.uploadResumeHint}</p>
        </div>
        <span className={resumeReady ? "state-pill state-pill--ready" : "state-pill"}>
          {resumeReady ? copy.ready : copy.required}
        </span>
      </div>

      <input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={onUpload} hidden />

      <button className="dropzone" type="button" onClick={() => inputRef.current?.click()}>
        <span className="file-icon">PDF</span>
        <strong>{resumeFile ? resumeFile.name : copy.choosePdf}</strong>
        <small>
          {isExtracting
            ? copy.readingResume
            : resumeFile
              ? `${getWordCount(resumeText)} words extracted`
              : copy.uploadSurface}
        </small>
      </button>

      <div className="upload-card__actions">
        <button className="secondary-button" type="button" onClick={() => inputRef.current?.click()}>
          {resumeFile ? copy.replacePdf : copy.uploadPdf}
        </button>
        <button className="secondary-button secondary-button--quiet" type="button" onClick={onRemove} disabled={!resumeFile && !resumeText}>
          {copy.remove}
        </button>
      </div>

      {resumeStatus && <p className={resumeReady ? "upload-status upload-status--ok" : "upload-status"}>{resumeStatus}</p>}
    </section>
  );
}

function TextAreaCard({
  id,
  label,
  optional = false,
  hint,
  value,
  placeholder,
  sample,
  allowSample = false,
  copy,
  onChange,
  onAction,
}) {
  const handleSample = () => {
    onChange(sample);
    onAction(`${label} sample added.`);
  };

  const handleClear = () => {
    onChange("");
    onAction(`${label} cleared.`);
  };

  return (
    <section className="field-card">
      <div className="field-card__top">
        <div>
          <label htmlFor={id}>{label}</label>
          <p>{hint}</p>
        </div>
        <div className="field-card__actions">
          {allowSample && sample && (
            <button type="button" onClick={handleSample}>
              {copy.sample}
            </button>
          )}
          <button type="button" onClick={handleClear} disabled={!value.trim()}>
            {copy.clear}
          </button>
        </div>
      </div>

      <textarea
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />

      <div className="field-card__meta">
        <span>{getWordCount(value)} words</span>
        <span>
          {optional ? copy.optionalContext : `${value.trim().length} / ${MINIMUM_CHARACTERS}+ characters`}
        </span>
      </div>
    </section>
  );
}

function InputCard({ id, label, hint, value, placeholder, copy, onChange, onAction }) {
  const handleClear = () => {
    onChange("");
    onAction(`${label} ${copy.clear.toLowerCase()}.`);
  };

  return (
    <section className="field-card field-card--compact">
      <div className="field-card__top">
        <div>
          <label htmlFor={id}>{label}</label>
          <p>{hint}</p>
        </div>
        <div className="field-card__actions">
          <button type="button" onClick={handleClear} disabled={!value.trim()}>
            {copy.clear}
          </button>
        </div>
      </div>

      <input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </section>
  );
}

function LocationSelect({ id, label, hint, value, placeholder, copy, onChange, onAction }) {
  const handleClear = () => {
    onChange("");
    onAction(`${label} ${copy.clear.toLowerCase()}.`);
  };

  return (
    <section className="field-card field-card--compact location-card">
      <div className="field-card__top">
        <div>
          <label htmlFor={id}>{label}</label>
          <p>{hint}</p>
        </div>
        <div className="field-card__actions">
          <button type="button" onClick={handleClear} disabled={!value.trim()}>
            {copy.clear}
          </button>
        </div>
      </div>

      <div className="select-wrap">
        <select
          id={id}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            if (event.target.value) {
              onAction(`${event.target.value} selected.`);
            }
          }}
        >
          <option value="">{placeholder}</option>
          {[...new Set(locationOptions)].map((location) => (
            <option key={location} value={location}>
                {location}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

function AnalyzerPage({
  selectedMode,
  resumeFile,
  resumeText,
  resumeStatus,
  isExtracting,
  jobDescription,
  targetLocation,
  workPreferences,
  completion,
  canAnalyze,
  isLoading,
  notice,
  analyzeButtonText,
  copy,
  onModeSelect,
  onResumeUpload,
  onRemoveResume,
  onSetJobDescription,
  onSetTargetLocation,
  onSetWorkPreferences,
  onClearAll,
  onSubmit,
  onNotice,
}) {
  const resumeJobPreview = resumeText.trim().length >= MINIMUM_CHARACTERS
    ? createJobRecommendations({
        jobDescription,
        targetLocation,
        workPreferences,
      }).slice(0, 5)
    : [];

  return (
    <>
      <section className="page-hero">
        <div className="page-hero__copy">
          <p className="eyebrow">{copy.privateCareerClarity}</p>
          <h1>{copy.heroTitle}</h1>
          <p>{copy.heroBody}</p>
        </div>

        <div className="hero-metrics" aria-label="Product benefits">
          <div>
            <strong>{copy.pdfFirst}</strong>
            <span>{copy.noManualPaste}</span>
          </div>
          <div>
            <strong>{copy.separateResults}</strong>
            <span>{copy.cleanReportPage}</span>
          </div>
          <div>
            <strong>{copy.actionable}</strong>
            <span>{copy.rewriteGuidance}</span>
          </div>
        </div>
      </section>

      <section className="workspace-grid">
        <form className="analyzer-panel" onSubmit={onSubmit}>
          <div className="section-heading">
            <p className="eyebrow">{copy.step1}</p>
            <h2>{copy.chooseSituation}</h2>
          </div>

          <ModeSelector selectedMode={selectedMode} copy={copy} onSelect={onModeSelect} />

          <div className="section-heading">
            <p className="eyebrow">{copy.step2}</p>
            <h2>{copy.addMaterials}</h2>
          </div>

          <ResumeUploadCard
            resumeFile={resumeFile}
            resumeText={resumeText}
            isExtracting={isExtracting}
            resumeStatus={resumeStatus}
            copy={copy}
            onUpload={onResumeUpload}
            onRemove={onRemoveResume}
          />

          <div className="field-grid">
            <TextAreaCard
              id="job-description"
              label={copy.jobDescription}
              hint={copy.jobDescriptionHint}
              value={jobDescription}
              placeholder={copy.jobDescriptionPlaceholder}
              copy={copy}
              onChange={onSetJobDescription}
              onAction={onNotice}
            />
          </div>

          <div className="section-heading">
            <p className="eyebrow">{copy.step3}</p>
            <h2>{copy.jobSearchPreferences}</h2>
          </div>

          <div className="field-grid field-grid--compact">
            <LocationSelect
              id="target-location"
              label={copy.targetLocation}
              hint={copy.targetLocationHint}
              value={targetLocation}
              placeholder={copy.targetLocationPlaceholder}
              copy={copy}
              onChange={onSetTargetLocation}
              onAction={onNotice}
            />

            <InputCard
              id="work-preferences"
              label={copy.workPreferences}
              hint={copy.workPreferencesHint}
              value={workPreferences}
              placeholder={copy.workPreferencesPlaceholder}
              copy={copy}
              onChange={onSetWorkPreferences}
              onAction={onNotice}
            />
          </div>

          <div className="submit-strip">
            <div>
              <strong>{canAnalyze ? copy.readyGenerate : copy.requiredMaterials}</strong>
              <span>{copy.resultsOpen}</span>
            </div>
            <button className="primary-button" type="submit" disabled={!canAnalyze}>
              {isLoading ? copy.analyzing : analyzeButtonText}
            </button>
          </div>
        </form>

        <aside className="coach-panel">
          <div className="readiness-card">
            <div className="readiness-card__top">
              <div>
                <p className="eyebrow">{copy.readiness}</p>
                <h2>{completion}%</h2>
              </div>
              <span className={canAnalyze ? "status status--ready" : "status"} />
            </div>
            <div className="progress-track" aria-hidden="true">
              <span style={{ width: `${completion}%` }} />
            </div>
            <p>{copy.unlockResults}</p>
          </div>

          <div className="quick-actions-card">
            <p className="eyebrow">{copy.quickActions}</p>
            <div className="panel-actions">
              <button className="secondary-button secondary-button--quiet" type="button" onClick={onClearAll}>
                {copy.clearAll}
              </button>
            </div>
          </div>

          <div className="promise-card">
            <p className="eyebrow">{copy.reportIncludes}</p>
            <ul>
              <li>{copy.likelySignals}</li>
              <li>{copy.matchedKeywords}</li>
              <li>{copy.specificActions}</li>
              <li>{copy.strongerBulletIncluded}</li>
            </ul>
          </div>

          {resumeJobPreview.length > 0 && (
            <div className="job-preview-card">
              <p className="eyebrow">{copy.smartJobMatches}</p>
              <div className="mini-job-links">
                {resumeJobPreview.map((job) => (
                  <a key={`preview-${job.platform}`} href={job.url} target="_blank" rel="noreferrer">
                    {job.platform}
                  </a>
                ))}
              </div>
            </div>
          )}

          {notice && <div className="notice-card">{notice}</div>}
        </aside>
      </section>
    </>
  );
}

function LoadingResults({ copy }) {
  return (
    <section className="results-shell">
      <div className="results-loading">
        <div className="loading-orbit" aria-hidden="true" />
        <p className="eyebrow">{copy.analyzingEyebrow}</p>
        <h1>{copy.buildingReport}</h1>
        <p>{copy.comparingMaterials}</p>
        <div className="skeleton-grid" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </section>
  );
}

function EmptyResults({ copy, onBack }) {
  return (
    <section className="results-shell">
      <div className="empty-results">
        <p className="eyebrow">{copy.noReport}</p>
        <h1>{copy.runAnalysis}</h1>
        <p>{copy.emptyResultsBody}</p>
        <button className="primary-button" type="button" onClick={onBack}>
          {copy.backToAnalyzer}
        </button>
      </div>
    </section>
  );
}

function ResumeUpgradePreview({ resumeUpgrade, resumeFile, copy, onDownloadResume, onDiscardResume }) {
  const previewUrl = resumeUpgrade.previewUrl || resumeFile?.previewUrl;
  const appliedLabel =
    resumeUpgrade.appliedCount > 0
      ? `${resumeUpgrade.appliedCount} ${copy.appliedEdits}`
      : copy.originalPreview;

  return (
    <div className="modified-resume-preview">
      <div className="modified-resume-preview__header">
        <div>
          <p className="eyebrow">{copy.modifiedPreview}</p>
          <h3>{copy.reviewBeforeDownload}</h3>
        </div>
        <span>{appliedLabel}</span>
      </div>

      <div className="resume-preview-grid">
        <div className="resume-preview-frame">
          {previewUrl ? (
            <iframe title="Modified resume preview" src={previewUrl} />
          ) : (
            <div className="resume-preview-empty">{copy.previewUnavailable}</div>
          )}
        </div>

        <aside className="edit-plan-card">
          <p className="eyebrow">{copy.textChanges}</p>
          <ul>
            {resumeUpgrade.edits.map((edit) => (
              <li key={edit.id} className={edit.applied ? "edit-plan-card__item edit-plan-card__item--applied" : "edit-plan-card__item"}>
                <span>{edit.applied ? copy.applied : copy.recommended}</span>
                <strong>{edit.title}</strong>
                <p>{edit.replacement}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="preview-actions">
        <button className="primary-button" type="button" onClick={onDownloadResume} disabled={!resumeUpgrade.blob}>
          {copy.downloadModifiedResume}
        </button>
        <button className="secondary-button secondary-button--quiet" type="button" onClick={onDiscardResume}>
          {copy.discardChanges}
        </button>
      </div>
    </div>
  );
}

function ResultsPage({
  report,
  resumeFile,
  copy,
  resumeUpgrade,
  isLoading,
  notice,
  onDownload,
  onChangeResume,
  onDownloadResume,
  onDiscardResume,
  onReset,
  onBack,
}) {
  if (isLoading) {
    return <LoadingResults copy={copy} />;
  }

  if (!report) {
    return <EmptyResults copy={copy} onBack={onBack} />;
  }

  return (
    <section className="results-shell">
      <div className="results-header">
        <div>
          <p className="eyebrow">{copy.analysisResults}</p>
          <h1>{report.headline}</h1>
          <p>{report.verdict}</p>
        </div>
        <div className={`score-card score-card--${getScoreLevel(report.fitScore)}`} style={{ "--score": `${report.fitScore}%` }}>
          <span>{copy.fitScore}</span>
          <strong>{report.fitScore}%</strong>
        </div>
      </div>

      <div className="report-actions" aria-label="Report actions">
        <button className="secondary-button" type="button" onClick={onDownload}>
          {copy.downloadReport}
        </button>
        <button className="secondary-button secondary-button--quiet" type="button" onClick={onReset}>
          {copy.newAnalysis}
        </button>
      </div>

      {notice && <div className="notice-card notice-card--results">{notice}</div>}

      <article className="resume-upgrade-card">
        <div>
          <p className="eyebrow">{copy.resumeOptimization}</p>
          <h2>{copy.improveQuestion}</h2>
          <p>{copy.improveBody}</p>
        </div>

        {resumeUpgrade.status === "preview" || resumeUpgrade.status === "error" ? (
          <ResumeUpgradePreview
            resumeUpgrade={resumeUpgrade}
            resumeFile={resumeFile}
            copy={copy}
            onDownloadResume={onDownloadResume}
            onDiscardResume={onDiscardResume}
          />
        ) : (
          <button className="primary-button" type="button" onClick={onChangeResume}>
            {resumeUpgrade.status === "generating" ? copy.preparingPreview : copy.changeResume}
          </button>
        )}
      </article>

      <div className="insight-strip">
        <div>
          <span>{copy.resumeSource}</span>
          <strong>{report.sourceFile ?? copy.uploadedPdf}</strong>
        </div>
        <div>
          <span>{copy.matchedSignals}</span>
          <strong>{report.matchedKeywords.length ? report.matchedKeywords.join(", ") : copy.needsKeywords}</strong>
        </div>
        <div>
          <span>{copy.fixNext}</span>
          <strong>{report.missingKeywords.slice(0, 3).join(", ")}</strong>
        </div>
      </div>

      <div className="report-grid">
        <article className="report-card report-card--wide">
          <h3>{copy.topSignals}</h3>
          <div className="signal-list">
            {report.signals.map((signal) => (
              <div className={`signal-item signal-item--${signal.confidence.toLowerCase()}`} key={signal.title}>
                <div>
                  <strong>{signal.title}</strong>
                  <p>{signal.detail}</p>
                </div>
                <span>{signal.confidence}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="report-card">
          <h3>{copy.strengths}</h3>
          <ul>
            {report.strengths.map((strength) => (
              <li key={strength}>{strength}</li>
            ))}
          </ul>
        </article>

        <article className="report-card">
          <h3>{copy.gapsToFix}</h3>
          <ul>
            {report.gaps.map((gap) => (
              <li key={gap}>{gap}</li>
            ))}
          </ul>
        </article>

        <article className="report-card report-card--wide">
          <h3>{copy.nextActions}</h3>
          <ol>
            {report.actions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ol>
        </article>

        <article className="report-card report-card--wide">
          <h3>{copy.strongerResumeBullet}</h3>
          <p className="rewrite">{report.rewrite}</p>
        </article>

        <article className="report-card report-card--wide">
          <h3>{copy.smartJobRecommendations}</h3>
          <div className="job-link-grid">
            {(report.jobRecommendations ?? []).map((job) => (
              <a key={`${job.platform}-${job.url}`} href={job.url} target="_blank" rel="noreferrer">
                <span>{job.type ? `${job.platform} / ${job.type}` : job.platform}</span>
                <strong>{job.title}</strong>
                <small>{`${job.role ?? report.targetTitle} · ${job.location ?? "Any location"} · ${job.availability ?? "Search link"}`}</small>
                <p>{job.description}</p>
              </a>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

function App() {
  const [page, setPage] = useState(getInitialPage);
  const [language, setLanguage] = useState("en");
  const [selectedMode, setSelectedMode] = useState("before");
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeStatus, setResumeStatus] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [targetLocation, setTargetLocation] = useState("");
  const [workPreferences, setWorkPreferences] = useState("");
  const [report, setReport] = useState(null);
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resumeUpgrade, setResumeUpgrade] = useState({
    status: "idle",
    previewUrl: "",
    blob: null,
    edits: [],
    appliedCount: 0,
  });
  const copy = useMemo(() => getUiCopy(language), [language]);
  const displayedReport = useMemo(() => (report ? localizeReport(report, language) : null), [report, language]);
  const resumeReady = resumeText.trim().length >= MINIMUM_CHARACTERS;
  const jobReady = jobDescription.trim().length >= MINIMUM_CHARACTERS;
  const canAnalyze = resumeReady && jobReady && !isLoading && !isExtracting;
  const analyzeButtonText = copy.analyzeResume;

  const completion = useMemo(() => {
    let score = 0;
    if (resumeReady) score += 45;
    if (jobReady) score += 40;
    if (targetLocation.trim()) score += 10;
    if (workPreferences.trim()) score += 5;
    return Math.min(score, 100);
  }, [resumeReady, jobReady, targetLocation, workPreferences]);

  const payload = useMemo(
    () => ({
      mode: "before",
      resume: resumeText,
      resumeFileName: resumeFile?.name ?? "",
      jobDescription,
      targetLocation,
      workPreferences,
      language,
    }),
    [resumeText, resumeFile, jobDescription, targetLocation, workPreferences, language],
  );

  useEffect(() => {
    const handlePopState = () => {
      setPage(getInitialPage());
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeFile?.previewUrl) {
        URL.revokeObjectURL(resumeFile.previewUrl);
      }
    };
  }, [resumeFile?.previewUrl]);

  useEffect(() => {
    return () => {
      if (resumeUpgrade.previewUrl) {
        URL.revokeObjectURL(resumeUpgrade.previewUrl);
      }
    };
  }, [resumeUpgrade.previewUrl]);

  const navigate = (nextPage) => {
    const path = nextPage === "results" ? "/results" : "/";
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    setPage(nextPage);
  };

  const handleModeSelect = (modeId) => {
    const mode = modes.find((item) => item.id === modeId);
    setSelectedMode(mode?.id ?? "before");
    const modeTitle = copy[`mode_${modeId}_title`] ?? mode?.title ?? "Analysis";
    setNotice(`${modeTitle} selected.`);
  };

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setResumeFile(null);
      setResumeText("");
      setResumeStatus("Please upload a PDF resume.");
      return;
    }

    setIsExtracting(true);
    setResumeFile({ name: file.name, size: file.size, file, previewUrl: URL.createObjectURL(file) });
    setResumeText("");
    setResumeStatus("Reading resume text from PDF...");
    setResumeUpgrade({ status: "idle", previewUrl: "", blob: null, edits: [], appliedCount: 0 });

    try {
      const extractedText = await extractPdfText(file);
      setResumeText(extractedText);

      if (extractedText.trim().length >= MINIMUM_CHARACTERS) {
        setResumeStatus(`${getWordCount(extractedText)} words extracted from ${file.name}.`);
        setNotice("Resume PDF uploaded successfully.");
      } else {
        setResumeStatus(
          "I could not read enough text from this PDF. Try a text-based PDF instead of a scanned image PDF.",
        );
        setNotice("The PDF uploaded, but not enough readable text was found.");
      }
    } catch (error) {
      console.error("PDF extraction failed:", error);
      setResumeText("");
      setResumeStatus("This PDF could not be read. Please upload a text-based PDF resume.");
      setNotice("Resume upload failed. Please try another PDF.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleRemoveResume = () => {
    setResumeFile(null);
    setResumeText("");
    setResumeStatus("");
    setResumeUpgrade({ status: "idle", previewUrl: "", blob: null, edits: [], appliedCount: 0 });
    setNotice("Resume PDF removed.");
  };

  const handleClearAll = () => {
    setResumeFile(null);
    setResumeText("");
    setResumeStatus("");
    setJobDescription("");
    setTargetLocation("");
    setWorkPreferences("");
    setReport(null);
    setResumeUpgrade({ status: "idle", previewUrl: "", blob: null, edits: [], appliedCount: 0 });
    setNotice("Form cleared. Upload your resume PDF and add the job description to start again.");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canAnalyze) {
      setNotice("Upload a readable PDF resume and add at least 60 characters of job description.");
      return;
    }

    setIsLoading(true);
    setNotice("");
    setReport(null);
    setResumeUpgrade({ status: "idle", previewUrl: "", blob: null, edits: [], appliedCount: 0 });
    navigate("results");

    const localReport = createReport(payload);

    try {
      const response = await axios.post("http://localhost:8000/analyze", payload);
      const analysis = response.data.analysis ?? localReport;
      setReport({
        ...analysis,
        jobRecommendations: analysis.jobRecommendations?.length
          ? analysis.jobRecommendations
          : createJobRecommendations({
              jobDescription,
              targetLocation,
              workPreferences,
            }),
      });
      setNotice("Analysis complete.");
    } catch (error) {
      console.error("Error:", error);
      setReport(localReport);
      setNotice("Backend is not reachable, so I generated the analysis in the frontend.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!report) return;

    const blob = createReportPdfBlob(localizeReport(report, language), copy);
    downloadBlob(blob, `resume-analysis-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    setNotice("PDF report downloaded.");
  };

  const handleChangeResume = async () => {
    if (!report || !resumeFile?.file) return;

    setResumeUpgrade({ status: "generating", previewUrl: "", blob: null, edits: [], appliedCount: 0 });
    setNotice("Preparing a layout-preserving resume preview from your uploaded PDF...");

    try {
      const modifiedResume = await createLayoutPreservingResumePdf({
        file: resumeFile.file,
        report,
        resumeText,
      });
      const previewUrl = modifiedResume.appliedCount ? URL.createObjectURL(modifiedResume.blob) : "";

      setResumeUpgrade({
        status: modifiedResume.appliedCount ? "preview" : "error",
        previewUrl,
        blob: modifiedResume.appliedCount ? modifiedResume.blob : null,
        edits: modifiedResume.edits,
        appliedCount: modifiedResume.appliedCount,
      });
      setNotice(
        modifiedResume.appliedCount
          ? "Modified resume preview is ready. Review it before downloading."
          : "Preview is ready, but this PDF did not expose editable text anchors. Review the recommended text changes carefully.",
      );
    } catch (error) {
      console.error("Resume preview failed:", error);
      setResumeUpgrade({
        status: "error",
        previewUrl: "",
        blob: null,
        edits: buildResumeEditPlan(report, resumeText, detectResumeLanguage(resumeText)),
        appliedCount: 0,
      });
      setNotice("I could not safely modify this PDF. The original resume preview is shown with the recommended text changes.");
    }
  };

  const handleDownloadResume = () => {
    if (!resumeUpgrade.blob) return;

    const baseName = (resumeFile?.name ?? "resume.pdf").replace(/\.pdf$/i, "");
    downloadBlob(resumeUpgrade.blob, `${baseName}-modified-${new Date().toISOString().slice(0, 10)}.pdf`);
    setNotice("Modified resume PDF downloaded.");
  };

  const handleDiscardResume = () => {
    setResumeUpgrade({ status: "idle", previewUrl: "", blob: null, edits: [], appliedCount: 0 });
    setNotice("Modified resume changes discarded.");
  };

  const handleReset = () => {
    handleClearAll();
    navigate("analyzer");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="app-shell">
      <TopBar
        page={page}
        language={language}
        copy={copy}
        onLanguageChange={setLanguage}
        onNavigateHome={() => navigate("analyzer")}
      />

      {page === "results" ? (
        <ResultsPage
          report={displayedReport}
          resumeFile={resumeFile}
          copy={copy}
          resumeUpgrade={resumeUpgrade}
          isLoading={isLoading}
          notice={notice}
          onDownload={handleDownload}
          onChangeResume={handleChangeResume}
          onDownloadResume={handleDownloadResume}
          onDiscardResume={handleDiscardResume}
          onReset={handleReset}
          onBack={() => navigate("analyzer")}
        />
      ) : (
        <AnalyzerPage
          selectedMode={selectedMode}
          resumeFile={resumeFile}
          resumeText={resumeText}
          resumeStatus={resumeStatus}
          isExtracting={isExtracting}
          jobDescription={jobDescription}
          targetLocation={targetLocation}
          workPreferences={workPreferences}
          completion={completion}
          canAnalyze={canAnalyze}
          isLoading={isLoading}
          notice={notice}
          analyzeButtonText={analyzeButtonText}
          copy={copy}
          onModeSelect={handleModeSelect}
          onResumeUpload={handleResumeUpload}
          onRemoveResume={handleRemoveResume}
          onSetJobDescription={setJobDescription}
          onSetTargetLocation={setTargetLocation}
          onSetWorkPreferences={setWorkPreferences}
          onClearAll={handleClearAll}
          onSubmit={handleSubmit}
          onNotice={setNotice}
        />
      )}
    </main>
  );
}

export default App;
