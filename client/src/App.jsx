import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { City, Country, State } from "country-state-city";
import { useTranslation } from "react-i18next";
import { jsPDF } from "jspdf";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import pdfWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.mjs?url";
import { supportedLanguages } from "./i18n";
import "./App.css";

const MINIMUM_CHARACTERS = 60;
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const modes = [
  {
    id: "before",
    title: "Resume Match Analyzer",
    description: "Check your resume against the role before you apply.",
    headline: "Your resume can be strengthened for this role.",
  },
];

const languageOptions = supportedLanguages;

const workPreferenceOptions = [
  { id: "remote", value: "Remote", labelKey: "preferenceRemote", hintKey: "preferenceRemoteHint" },
  { id: "hybrid", value: "Hybrid", labelKey: "preferenceHybrid", hintKey: "preferenceHybridHint" },
  { id: "onsite", value: "On-site", labelKey: "preferenceOnsite", hintKey: "preferenceOnsiteHint" },
  { id: "flexible", value: "Flexible hours", labelKey: "preferenceFlexible", hintKey: "preferenceFlexibleHint" },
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
    targetLocation: "Job location",
    targetLocationHint: "Which city are you looking for a job in? Select one city from the suggestions.",
    targetLocationPlaceholder: "Search city, e.g. Frankfurt or Surat...",
    workPreferences: "Work preferences",
    workPreferencesHint: "Optional preferences such as remote, visa, salary, seniority, or industry.",
    workPreferencesPlaceholder: "Example: Remote SaaS roles, mid-level, frontend, visa sponsorship...",
    preferenceRemote: "Remote",
    preferenceRemoteHint: "Work from anywhere",
    preferenceHybrid: "Hybrid",
    preferenceHybridHint: "Office plus home",
    preferenceOnsite: "On-site",
    preferenceOnsiteHint: "Office-based roles",
    preferenceFullTime: "Full-time",
    preferenceFullTimeHint: "Permanent schedule",
    preferencePartTime: "Part-time",
    preferencePartTimeHint: "Reduced hours",
    preferenceContract: "Contract",
    preferenceContractHint: "Project-based work",
    preferenceVisa: "Visa sponsorship",
    preferenceVisaHint: "Employer support",
    preferenceFlexible: "Flexible hours",
    preferenceFlexibleHint: "Adaptable schedule",
    preferenceCustomLabel: "Add details",
    preferenceCustomPlaceholder: "Add salary, seniority, industry, or other preferences...",
    preferenceSelected: "preferences selected",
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
    requiredMaterials: "Resume PDF, job description, and job location are required",
    resultsOpen: "Results open on a dedicated page with a professional PDF report.",
    analyzing: "Analyzing...",
    analyzeResume: "Analyze Resume",
    readiness: "Readiness",
    unlockResults: "Upload a readable PDF resume, add the job description, and select a city to unlock the results page.",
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
      "We modify a copy of your uploaded resume directly, preserving the same design, spacing, colors, and structure while improving only truthful text content.",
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
    downloadModifiedResume: "Download Resume",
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
    dashboard: "Dashboard",
    resumeBuilder: "Resume Builder",
    analytics: "Analytics",
    savedReports: "Saved Reports",
    savedReportsBody: "Downloadable analysis reports will appear here after report persistence is connected.",
    optimizedResume: "Resume Improvement Plan",
    modifiedOriginalResume: "Resume Improvement Plan",
    originalResume: "Original Resume",
    selectTemplate: "Select an ATS-friendly template",
    downloadPdf: "Download PDF",
    downloadDocx: "Download DOCX",
    downloadTxt: "Download TXT",
    buildOptimizedResume: "View Resume Improvement Plan",
    buildCustomizedResume: "View Resume Improvement Plan",
    resumeImprovementPlan: "Resume Improvement Plan",
    improvementPlanIntro: "Review section-wise recommendations beside your original resume. This step does not modify or download your resume.",
    customizedResumeIntro: "Review exactly what should change before creating a customized resume.",
    customizedRecommendations: "Recommended changes",
    sectionWiseChanges: "Section-wise changes",
    closeImprovementPlan: "Back to Results",
    noImprovementRecommendations: "No specific resume improvements were found for this job description yet.",
    improvementPlanReady: "Resume improvement plan is ready beside your original resume.",
    backToRecommendations: "Back to Recommendations",
    preserveOriginalLayout: "Same uploaded resume design preserved",
    appliedTextEdits: "text edits applied inside the original resume",
    modifiedResumeReady: "Resume preview is ready.",
    noSafePdfEdits: "I could not safely place text edits in this PDF. The original resume is unchanged.",
    downloadPdfOnly: "Download PDF",
    currentText: "Current text",
    currentIssue: "Current problem",
    recommendedChange: "Recommended replacement",
    improvedVersion: "Recommended replacement",
    reason: "Why This Helps",
    priority: "Priority",
    selectedRecommendations: "selected recommendations",
    editOptimizedResume: "Edit optimized resume before download",
    locationSearchPlaceholder: "Search city, e.g. Frankfurt or Surat...",
    locationSearchHint: "Use arrow keys, Enter, and Escape to choose a city.",
    locationTooShort: "Type at least 2 characters to search worldwide cities.",
    locationLoading: "Searching locations...",
    locationError: "Location search failed. Try again.",
    locationRequired: "Select the job city from the location suggestions.",
    noJobsForLocation: "No matching jobs found in this location. Try nearby cities or remote jobs.",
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

function getUiCopy(language, t) {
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
  const legacyCopy = {
    ...uiTranslations.en,
    ...(uiTranslations[language] ?? {}),
    ...(uiTranslationAugments[language] ?? {}),
    ...compactPack,
  };
  const translationKeys = [
    ...Object.keys(uiTranslations.en),
    ...Object.keys(uiTranslations[language] ?? {}),
    ...Object.keys(uiTranslationAugments[language] ?? {}),
    ...Object.keys(compactPack),
    "country",
    "state",
    "city",
    "countryPlaceholder",
    "statePlaceholder",
    "cityPlaceholder",
    "selectCountryFirst",
    "selectStateFirst",
    "noOptions",
    "searchOptions",
    "locationReady",
    "selected",
    "words",
    "charactersRequired",
    "dashboard",
    "resumeBuilder",
    "analytics",
    "savedReports",
    "savedReportsBody",
    "optimizedResume",
    "modifiedOriginalResume",
    "originalResume",
    "selectTemplate",
    "downloadPdf",
    "downloadDocx",
    "downloadTxt",
    "buildOptimizedResume",
    "buildCustomizedResume",
    "resumeImprovementPlan",
    "improvementPlanIntro",
    "customizedResumeIntro",
    "customizedRecommendations",
    "sectionWiseChanges",
    "closeImprovementPlan",
    "noImprovementRecommendations",
    "improvementPlanReady",
    "backToRecommendations",
    "currentText",
    "currentIssue",
    "recommendedChange",
    "improvedVersion",
    "reason",
    "priority",
    "editOptimizedResume",
    "preserveOriginalLayout",
    "appliedTextEdits",
    "modifiedResumeReady",
    "noSafePdfEdits",
    "downloadPdfOnly",
    "locationSearchPlaceholder",
    "locationSearchHint",
    "locationTooShort",
    "locationLoading",
    "locationError",
    "locationRequired",
    "noJobsForLocation",
    "preferenceRemote",
    "preferenceRemoteHint",
    "preferenceHybrid",
    "preferenceHybridHint",
    "preferenceOnsite",
    "preferenceOnsiteHint",
    "preferenceFullTime",
    "preferenceFullTimeHint",
    "preferencePartTime",
    "preferencePartTimeHint",
    "preferenceContract",
    "preferenceContractHint",
    "preferenceVisa",
    "preferenceVisaHint",
    "preferenceFlexible",
    "preferenceFlexibleHint",
    "preferenceCustomLabel",
    "preferenceCustomPlaceholder",
    "preferenceSelected",
  ];
  const translatedCopy = [...new Set(translationKeys)].reduce((nextCopy, key) => {
    nextCopy[key] = t(`copy.${key}`, {
      defaultValue: legacyCopy[key] ?? key,
      lng: language,
      fallbackLng: false,
    });
    return nextCopy;
  }, {});

  const baseCopy = {
    ...legacyCopy,
    ...translatedCopy,
  };

  return {
    ...baseCopy,
    formatWords: (count) => t("status.wordsExtracted", { count, defaultValue: `${count} words extracted`, fallbackLng: false }),
    formatCharactersRequired: (count) =>
      t("copy.charactersRequired", { count, defaultValue: `${count} / ${MINIMUM_CHARACTERS}+ characters`, fallbackLng: false }),
    formatSampleAdded: (field) => t("status.sampleAdded", { field, defaultValue: `${field} sample added.`, fallbackLng: false }),
    formatFieldCleared: (field) => t("status.fieldCleared", { field, defaultValue: `${field} cleared.`, fallbackLng: false }),
    formatLocationSelected: (value) => t("status.locationSelected", { value, defaultValue: `${value} selected.`, fallbackLng: false }),
    locationCleared: t("status.locationCleared", { defaultValue: "Location cleared.", fallbackLng: false }),
    resumeGenerated: t("status.resumeGenerated", { defaultValue: "Optimized resume generated.", fallbackLng: false }),
    downloadReady: t("status.downloadReady", { defaultValue: "Download ready.", fallbackLng: false }),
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

function localizeReport(report, translator = "en") {
  const isTranslator = typeof translator === "function";
  const lexicon = isTranslator ? reportLexicon.en : reportLexicon[translator] ?? reportLexicon.en;
  const translate = (key, defaultValue, values = {}) =>
    isTranslator ? translator(key, { defaultValue, fallbackLng: false, ...values }) : defaultValue;
  const role = report.targetTitle ?? "target role";
  const gaps = (report.missingKeywords?.slice(0, 3) ?? []).join(", ") || "the target keywords";
  const focus = [...(report.matchedKeywords ?? []), ...(report.missingKeywords ?? [])].slice(0, 3).join(", ") || "the target requirements";
  const riskSignal = report.signals?.[2] ?? {};
  const fallbackActions = lexicon.actions(gaps);

  return {
    ...report,
    headline: translate("report.headline", lexicon.headline(role), { role }),
    verdict:
      report.fitScore >= 78
        ? translate("report.verdictHigh", lexicon.verdictHigh)
        : translate("report.verdictLow", lexicon.verdictLow),
    signals: [
      {
        ...(report.signals?.[0] ?? {}),
        title: translate("report.signalKeywords", lexicon.signals[0]),
        detail: translate("report.signalKeywordsDetail", lexicon.signalDetails[0](gaps), { gaps }),
      },
      {
        ...(report.signals?.[1] ?? {}),
        title: translate("report.signalImpact", lexicon.signals[1]),
        detail: translate("report.signalImpactDetail", lexicon.signalDetails[1]),
      },
      {
        ...riskSignal,
        title: translate("report.signalRisk", `${riskSignal.confidence ?? "Medium"} ${lexicon.signals[2]}`),
        detail: translate("report.signalRiskDetail", lexicon.signalDetails[2]),
      },
    ],
    actions: [
      translate("report.actionProof", fallbackActions[0], { gaps }),
      translate("report.actionKeywords", fallbackActions[1]),
      translate("report.actionBullets", fallbackActions[2]),
      translate("report.actionApply", fallbackActions[3]),
    ],
    rewrite: translate("report.rewrite", lexicon.rewrite(role, focus), { role, focus }),
  };
}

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

function buildResumeRecommendations({ resume = "", targetTitle = "target role", matchedLabels = [], missingLabels = [], impactReady = false, fitScore = 0 }) {
  const lines = extractResumeLines(resume);
  const roleKeywords = [...new Set([...matchedLabels, ...missingLabels])].filter(Boolean);
  const keywordText = roleKeywords.slice(0, 5).join(", ") || "the most relevant job keywords";
  const truthfulText = matchedLabels.slice(0, 4).join(", ") || "relevant experience";
  const missingText = missingLabels.slice(0, 4).join(", ") || "clearer role-specific keywords";
  const sectionHeadingPattern =
    /^(summary|profile|professional summary|objective|work experience|experience|employment|professional experience|work history|education|academic history|academic background|projects|portfolio|skills|technical skills|core skills|technologies|certifications|certificates|licenses|training|additional information)$/i;
  const isSectionHeading = (line = "") => sectionHeadingPattern.test(line.replace(/[:-]/g, " ").trim());
  const isContactLine = (line = "") => /@|https?:|linkedin|github|phone|email|address|\+?\d[\d\s().-]{6,}/i.test(line);
  const extractContactText = () => {
    const email = lines.join(" ").match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
    const directPhone = lines.find((line) => /\+?\d[\d\s().-]{6,}/i.test(line)) || "";
    const phoneLabelIndex = lines.findIndex((line) => /^phone\b/i.test(line));
    const phone = directPhone || (phoneLabelIndex >= 0 ? lines[phoneLabelIndex + 1] || "" : "");
    const addressLine = lines.find((line) => /^address\b/i.test(line))?.replace(/^address\s*:?\s*/i, "");
    return [
      phone ? `Phone: ${normalizeTextForResume(phone.replace(/^phone\s*:?\s*/i, ""))}` : "",
      email ? `Email: ${email}` : "",
      addressLine ? `Location: ${normalizeTextForResume(addressLine)}` : "",
    ]
      .filter(Boolean)
      .join(" | ");
  };
  const uniqueLines = (items = []) => {
    const seen = new Set();
    return items.filter((line) => {
      if (!line) return false;
      const key = normalizeTextForResume(line).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  const sectionLines = (startPattern, stopPattern) => {
    const startIndex = lines.findIndex((line) => startPattern.test(line.replace(/[:-]/g, " ").trim()));
    if (startIndex < 0) return [];
    const rest = lines.slice(startIndex + 1);
    const stopIndex = rest.findIndex((line) => stopPattern.test(line.replace(/[:-]/g, " ").trim()));
    return (stopIndex >= 0 ? rest.slice(0, stopIndex) : rest).filter((line) => !isSectionHeading(line));
  };
  const buildExperienceReplacement = (text = "") => {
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
  };
  const nameLine = lines.find((line) => line.length > 2 && line.length < 70 && !isContactLine(line) && !isSectionHeading(line));
  const contactText = extractContactText();
  const experienceSection = sectionLines(
    /^(work experience|experience|employment|professional experience|work history)$/i,
    /^(education|academic history|academic background|projects|portfolio|skills|technical skills|certifications|additional information)$/i,
  );
  const summaryLine =
    lines.find((line) => line.length > 35 && line !== nameLine && !isContactLine(line) && !isSectionHeading(line) && !/university|college|bachelor|master|degree/i.test(line)) ||
    lines.find((line) => line !== nameLine && !isSectionHeading(line) && /software|developer|engineer|analyst|designer|manager|professional/i.test(line));
  const explicitSkillsLine = lines.find((line) => /^(technical skills|skills|core skills|technologies)\s*[:|-]/i.test(line));
  const skillEvidenceLine = lines.find((line) => !isSectionHeading(line) && /\b(react|javascript|typescript|python|java|sql|testing|api|frontend|backend)\b/i.test(line));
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
    /^(projects|portfolio|personal projects)$/i,
    /^(education|academic history|academic background|skills|technical skills|certifications|additional information|work experience|experience)$/i,
  );
  const projectLine =
    projectSection.find((line) => /project|portfolio|\bbuilt\b|\bdeveloped\b|\bcreated\b|\bapplication\b/i.test(line)) ||
    lines.find((line) => /project|portfolio/i.test(line) && !isSectionHeading(line));
  const cleanProjectLine = projectLine && !/master|bachelor|university|college|degree|education|academic/i.test(projectLine) ? projectLine : "";
  const educationLine = lines.find((line) => !isSectionHeading(line) && !/student at/i.test(line) && /university|college|bachelor|master|degree/i.test(line));
  const certificationLine = lines.find((line) => !isSectionHeading(line) && /certification|certificate|license|training/i.test(line));
  const makeCard = (card) => (card.currentText && card.improvedVersion ? card : null);

  const recommendations = [
    makeCard({
      id: "personal-info-cleanup",
      section: "Personal Information",
      currentText: [nameLine, contactText].filter(Boolean).join(" | "),
      currentIssue: "Contact details should be easy for recruiters to scan.",
      recommendedChange: [nameLine, contactText].filter(Boolean).join(" | "),
      improvedVersion: [nameLine, contactText].filter(Boolean).join(" | "),
      reason: "Keeps truthful personal information intact while presenting it clearly in the final resume header.",
      priority: "Low",
    }),
    makeCard({
      id: "summary-role-alignment",
      section: "Professional Summary",
      currentText: summaryLine,
      currentIssue:
        missingLabels.length > matchedLabels.length
          ? `The summary does not make the ${targetTitle} match obvious enough.`
          : `The summary can connect the candidate's strongest evidence more directly to ${targetTitle}.`,
      recommendedChange: `Rewrite the summary to mention ${targetTitle}, ${keywordText}, and the strongest truthful evidence already present in the resume.`,
      improvedVersion: `${targetTitle} candidate with experience in ${truthfulText}, focused on reliable execution, clear ownership, and practical problem solving.`,
      reason: "A recruiter should understand the role fit in the first few seconds of reading.",
      priority: missingLabels.length ? "High" : "Medium",
    }),
    makeCard({
      id: "skills-keyword-coverage",
      section: "Skills",
      currentText: skillsLine,
      currentIssue: missingLabels.length ? `Missing or weak ATS keywords: ${missingText}.` : "Skills are relevant but can be grouped more cleanly.",
      recommendedChange: `Add only truthful skills/tools from the resume background and job description, prioritizing ${keywordText}.`,
      improvedVersion: `Skills: ${truthfulText}`,
      reason: "ATS systems score exact skills more reliably when they appear in a dedicated skills section.",
      priority: missingLabels.length >= 2 ? "High" : "Medium",
    }),
    makeCard({
      id: "experience-proof",
      section: "Experience",
      currentText: experienceText,
      currentIssue: impactReady ? "The experience is useful, but the impact can be clearer." : "The experience uses weak task wording instead of achievement-based wording.",
      recommendedChange:
        "Rewrite relevant bullets with action, tool/skill, scope, and truthful result. Keep employers, dates, and experience facts unchanged.",
      improvedVersion: experienceReplacement,
      reason: "Uses stronger action verbs and explains value without inventing companies, dates, metrics, or responsibilities.",
      priority: "High",
    }),
    makeCard({
      id: "projects-relevance",
      section: "Projects",
      currentText: cleanProjectLine,
      currentIssue: "Project wording should explain what was built and why it matters for the target role.",
      recommendedChange: cleanProjectLine ? `${cleanProjectLine.replace(/[.;]\s*$/, "")} - clarified with tools used, ownership, and target-role relevance.` : "",
      improvedVersion: cleanProjectLine ? `${cleanProjectLine.replace(/[.;]\s*$/, "")} - clarified with tools used, ownership, and target-role relevance.` : "",
      reason: "Projects can close skill gaps when work experience is limited, but they must stay truthful.",
      priority: "Medium",
    }),
    makeCard({
      id: "education-relevance",
      section: "Education",
      currentText: educationLine,
      currentIssue: "Education should stay factual while highlighting only relevant academic context.",
      recommendedChange: educationLine,
      improvedVersion: educationLine,
      reason: "Preserves degrees and institutions exactly while keeping the final resume concise.",
      priority: fitScore >= 78 ? "Low" : "Medium",
    }),
    makeCard({
      id: "certifications-relevance",
      section: "Certifications / Additional Information",
      currentText: certificationLine,
      currentIssue: "Relevant credentials should be easy to find.",
      recommendedChange: certificationLine,
      improvedVersion: certificationLine,
      reason: "Keeps real certifications visible without inventing credentials.",
      priority: "Medium",
    }),
    makeCard({
      id: "ats-keyword-balance",
      section: "ATS Keywords",
      currentText: skillsLine || summaryLine,
      currentIssue:
        missingLabels.length > 0
          ? `The job description emphasizes ${missingText}, but the resume does not clearly support all of them yet.`
          : "Keyword coverage is strong enough for light polishing.",
      recommendedChange: missingLabels.length
        ? `Place truthful keywords such as ${truthfulText} in the summary, skills, and relevant experience bullets. Keep unsupported keywords out of the final resume.`
        : `Keep ${keywordText} visible in summary, skills, and experience.`,
      improvedVersion: missingLabels.length
        ? `Place truthful keywords such as ${truthfulText} in the summary, skills, and relevant experience bullets. Keep unsupported keywords out of the final resume.`
        : `Keep ${keywordText} visible in summary, skills, and experience.`,
      reason: "Balanced keyword placement helps ATS matching while keeping the resume credible for human reviewers.",
      priority: missingLabels.length ? "High" : "Low",
    }),
  ].filter(Boolean);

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

function createReport({
  mode,
  resume,
  jobDescription,
  resumeFileName,
  targetLocation = "",
  targetLocationObject = null,
  workPreferences = "",
}) {
  const selectedMode = modes.find((item) => item.id === mode) ?? modes[0];
  const selectedLocation = normalizeSelectedJobLocation(targetLocationObject, targetLocation);
  const cleanResume = sanitizeResumeText(resume);
  const resumeTerms = findTerms(cleanResume);
  const jobTerms = findTerms(jobDescription);
  const jobTermKeys = new Set(jobTerms.map((term) => term.key));
  const resumeTermKeys = new Set(resumeTerms.map((term) => term.key));
  const matchedTerms = jobTerms.filter((term) => resumeTermKeys.has(term.key));
  const missingTerms = jobTerms.filter((term) => !resumeTermKeys.has(term.key));
  const matchRatio = jobTerms.length ? matchedTerms.length / jobTerms.length : 0.45;
  const impactReady = hasImpact(resume);
  const optionalContext = Boolean(selectedLocation || workPreferences.trim());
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
    resumeRecommendations: buildResumeRecommendations({
      resume: cleanResume,
      targetTitle,
      matchedLabels: strongestTerms,
      missingLabels,
      impactReady,
      fitScore,
    }),
    matchedKeywords: strongestTerms,
    missingKeywords: gaps,
    sourceFile: resumeFileName,
    stats: {
      resumeWords: getWordCount(cleanResume),
      jobWords: getWordCount(jobDescription),
      optionalContext,
      selectedLocation,
      jobSignalsFound: jobTermKeys.size,
    },
  };

  return {
    ...report,
    jobRecommendations: createJobRecommendations({
      jobDescription,
      targetLocation,
      targetLocationObject,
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

function normalizeSelectedJobLocation(locationObject, fallbackLocation = "") {
  const displayName = normalizeTextForResume(locationObject?.displayName || fallbackLocation);
  if (!displayName) {
    return null;
  }

  return {
    city: normalizeTextForResume(locationObject?.city || displayName.split(",")[0] || ""),
    region: normalizeTextForResume(locationObject?.region || ""),
    country: normalizeTextForResume(locationObject?.country || ""),
    latitude: locationObject?.latitude ? String(locationObject.latitude) : "",
    longitude: locationObject?.longitude ? String(locationObject.longitude) : "",
    displayName,
  };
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

function createJobSearchProfile({ jobDescription = "", targetLocation = "", targetLocationObject = null, workPreferences = "" }) {
  const jobTerms = findTerms(jobDescription).map((term) => term.label);
  const skills = [...new Set(jobTerms)].slice(0, 7);
  const title = inferJobTitle(jobDescription, skills);
  const selectedLocation = normalizeSelectedJobLocation(targetLocationObject, targetLocation);
  const location = selectedLocation?.displayName || inferLocation(jobDescription, targetLocation, workPreferences);
  const remote = false;
  const companies = extractCompanyNames(jobDescription);
  const query = title || "career opportunity";
  const techIntent = /software|developer|engineer|frontend|front end|backend|full stack|react|javascript|typescript|data|devops|api|dashboard/i.test(
    `${title} ${jobDescription}`,
  );

  return {
    title,
    skills,
    location,
    selectedLocation,
    remote,
    companies,
    query,
    techIntent,
    encodedQuery: encodeQuery(query),
    encodedLocation: encodeQuery(location),
    slugQuery: slugifyJobQuery(query),
  };
}

function createJobRecommendations({ jobDescription = "", targetLocation = "", targetLocationObject = null, workPreferences = "" }) {
  const profile = createJobSearchProfile({ jobDescription, targetLocation, targetLocationObject, workPreferences });
  if (!profile.location || !profile.selectedLocation) {
    return [];
  }

  const locationLabel = profile.location ? ` in ${profile.location}` : "";
  const reason = profile.skills.length
    ? `Matches role keywords from the job description: ${profile.skills.slice(0, 3).join(", ")}.`
    : `Uses the extracted role title "${profile.title}" instead of the full job-description sentence.`;

  const links = [
    {
      platform: "LinkedIn",
      type: "Job board",
      title: `${profile.title} openings${locationLabel}`,
      description: `${reason} Search is limited to ${profile.location}.`,
      url: `https://www.linkedin.com/jobs/search/?keywords=${profile.encodedQuery}&location=${profile.encodedLocation}`,
    },
    {
      platform: "Indeed",
      type: "Job board",
      title: `${profile.title} listings${locationLabel}`,
      description: `Broad search across active postings in ${profile.location}.`,
      url: `https://www.indeed.com/jobs?q=${profile.encodedQuery}&l=${profile.encodedLocation}`,
    },
    {
      platform: "Glassdoor",
      type: "Job board",
      title: `${profile.title} roles with company context${locationLabel}`,
      description: `Useful for company context and reviews in ${profile.location}.`,
      url: `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${profile.encodedQuery}&locKeyword=${profile.encodedLocation}`,
    },
    {
      platform: "ZipRecruiter",
      type: "Job board",
      title: `${profile.title} fast-apply matches${locationLabel}`,
      description: `Fast-apply search scoped to ${profile.location}.`,
      url: `https://www.ziprecruiter.com/jobs-search?search=${profile.encodedQuery}&location=${profile.encodedLocation}`,
    },
    {
      platform: "SimplyHired",
      type: "Job board",
      title: `${profile.title} broad-market listings${locationLabel}`,
      description: `Reliable broad search for local listings in ${profile.location}.`,
      url: `https://www.simplyhired.com/search?q=${profile.encodedQuery}&l=${profile.encodedLocation}`,
    },
    {
      platform: "Wellfound",
      type: "Startup board",
      title: `${profile.title} startup roles${locationLabel}`,
      description: `Startup and SaaS searches filtered around ${profile.location}.`,
      url: `https://wellfound.com/jobs?keyword=${profile.encodedQuery}&location=${profile.encodedLocation}`,
    },
    {
      platform: "Monster",
      type: "Search",
      title: `${profile.title} Monster listings${locationLabel}`,
      description: `Search-backed Monster results for ${profile.location}.`,
      url: `https://www.google.com/search?q=${encodeQuery(`${profile.query} jobs ${profile.location} site:monster.com/jobs`)}`,
    },
    {
      platform: "Google Jobs",
      type: "Search",
      title: `${profile.title} aggregated openings${locationLabel}`,
      description: `Searches job boards, company pages, and application systems in ${profile.location}.`,
      url: `https://www.google.com/search?q=${encodeQuery(`${profile.query} jobs ${profile.location}`)}`,
    },
  ];

  if (profile.techIntent) {
    links.push(
      {
        platform: "Dice",
        type: "Search",
        title: `${profile.title} technical listings${locationLabel}`,
        description: `Search-backed technical listings in ${profile.location}.`,
        url: `https://www.google.com/search?q=${encodeQuery(`${profile.query} ${profile.location} site:dice.com/jobs`)}`,
      },
      {
        platform: "Built In",
        type: "Search",
        title: `${profile.title} startup and tech-company roles${locationLabel}`,
        description: `Search-backed startup and technology company listings in ${profile.location}.`,
        url: `https://www.google.com/search?q=${encodeQuery(`${profile.query} ${profile.location} site:builtin.com/jobs`)}`,
      },
    );
  }

  profile.companies.forEach((company) => {
    links.push({
      platform: `${company} Careers`,
      type: "Company careers",
      title: `${profile.title} roles at ${company}${locationLabel}`,
      description: `Direct company-careers search scoped to ${profile.location}.`,
      url: `https://www.google.com/search?q=${encodeQuery(`${company} careers ${profile.title} ${profile.location}`)}`,
    });
  });

  links.push({
    platform: "Greenhouse / Lever",
    type: "Company ATS",
    title: `${profile.title} roles on company ATS pages${locationLabel}`,
    description: `Searches common company application systems for direct postings in ${profile.location}.`,
    url: `https://www.google.com/search?q=${encodeQuery(`(${profile.query}) (site:greenhouse.io OR site:lever.co) ${profile.location}`)}`,
  });

  return links
    .filter(hasValidJobUrl)
    .slice(0, 12)
    .map((job) => ({
      ...job,
      role: profile.title,
      location: profile.location,
      availability: "Selected-city search",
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

function extractResumeLines(resumeText) {
  return sanitizeResumeText(resumeText)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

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
    .slice(0, 140)
    .join("\n");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}


async function extractPdfText(file) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const header = String.fromCharCode(...bytes.slice(0, 5));

  if (header !== "%PDF-") {
    throw new Error("Only PDF files are supported.");
  }

  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const rows = [];

    content.items
      .filter((item) => item.str && normalizeTextForResume(item.str))
      .map((item) => ({
        text: normalizeTextForResume(item.str),
        x: item.transform?.[4] ?? 0,
        y: Math.round(item.transform?.[5] ?? 0),
      }))
      .sort((a, b) => b.y - a.y || a.x - b.x)
      .forEach((item) => {
        const previous = rows[rows.length - 1];
        if (previous && Math.abs(previous.y - item.y) <= 3) {
          previous.parts.push(item);
        } else {
          rows.push({ y: item.y, parts: [item] });
        }
      });

    pages.push(
      rows
        .map((row) => row.parts.sort((a, b) => a.x - b.x).map((part) => part.text).join(" "))
        .join("\n"),
    );
  }

  const cleanText = sanitizeResumeText(pages.join("\n"));
  if (!cleanText) {
    throw new Error("No readable resume text found in this PDF.");
  }
  return cleanText;
}

function getInitialPage() {
  const path = window.location.pathname.replace(/^\//, "") || "analyzer";
  return [
    "dashboard",
    "resume-builder",
    "analytics",
    "saved-reports",
    "results",
  ].includes(path)
    ? path
    : "analyzer";
}

function TopBar({ page, language, copy, onLanguageChange, onNavigate }) {
  return (
    <header className="topbar">
      <button className="brand-mark" type="button" onClick={() => onNavigate("analyzer")} aria-label="Go to analyzer">
        <span>WR</span>
        <div>
          <strong>Why Was I Rejected?</strong>
          <small>AI Analyzer</small>
        </div>
      </button>
      <nav className="topbar__nav" aria-label="App navigation">
        <button type="button" className={page === "analyzer" ? "nav-pill nav-pill--active" : "nav-pill"} onClick={() => onNavigate("analyzer")}>
          {copy.analyzer}
        </button>
        <button type="button" className={page === "dashboard" ? "nav-pill nav-pill--active" : "nav-pill"} onClick={() => onNavigate("dashboard")}>
          {copy.dashboard}
        </button>
        <button
          type="button"
          className={page === "resume-builder" ? "nav-pill nav-pill--active" : "nav-pill"}
          onClick={() => onNavigate("resume-builder")}
        >
          {copy.resumeBuilder}
        </button>
        <span className={page === "results" ? "nav-pill nav-pill--active" : "nav-pill"}>{copy.results}</span>
      </nav>
      <div className="topbar__tools">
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
      </div>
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
              ? copy.formatWords(getWordCount(resumeText))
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
    onAction(copy.formatSampleAdded(label));
  };

  const handleClear = () => {
    onChange("");
    onAction(copy.formatFieldCleared(label));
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
        <span>
          {getWordCount(value)} {copy.words}
        </span>
        <span>
          {optional ? copy.optionalContext : copy.formatCharactersRequired(value.trim().length)}
        </span>
      </div>
    </section>
  );
}

function normalizePreference(value = "") {
  return value.toLowerCase().replace(/[-\s]+/g, " ").trim();
}

function splitPreferenceText(value = "") {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function WorkPreferenceSelector({ id, label, hint, value, copy, onChange, onAction }) {
  const preferenceTokens = useMemo(() => splitPreferenceText(value), [value]);
  const selectedOptionIds = useMemo(() => {
    const normalizedTokens = new Set(preferenceTokens.map(normalizePreference));
    return new Set(
      workPreferenceOptions
        .filter((option) => normalizedTokens.has(normalizePreference(option.value)))
        .map((option) => option.id),
    );
  }, [preferenceTokens]);
  const customPreferenceText = useMemo(
    () =>
      preferenceTokens
        .filter(
          (token) =>
            !workPreferenceOptions.some((option) => normalizePreference(option.value) === normalizePreference(token)),
        )
        .join(", "),
    [preferenceTokens],
  );

  const updatePreferences = (nextSelectedIds, nextCustomText = customPreferenceText) => {
    const selectedValues = workPreferenceOptions
      .filter((option) => nextSelectedIds.has(option.id))
      .map((option) => option.value);
    const customValues = splitPreferenceText(nextCustomText).filter(
      (token) => !workPreferenceOptions.some((option) => normalizePreference(option.value) === normalizePreference(token)),
    );
    onChange([...selectedValues, ...customValues].join(", "));
  };

  const handleToggle = (optionId) => {
    const nextSelectedIds = new Set(selectedOptionIds);
    if (nextSelectedIds.has(optionId)) {
      nextSelectedIds.delete(optionId);
    } else {
      nextSelectedIds.add(optionId);
    }
    updatePreferences(nextSelectedIds);
  };

  const handleClear = () => {
    onChange("");
    onAction?.(copy.formatFieldCleared(label));
  };

  return (
    <section className="field-card field-card--compact preference-card" aria-labelledby={`${id}-label`}>
      <div className="field-card__top">
        <div>
          <div className="field-label" id={`${id}-label`}>
            {label}
          </div>
          <p>{hint}</p>
        </div>
        <div className="field-card__actions">
          <button type="button" onClick={handleClear} disabled={!value.trim()}>
            {copy.clear}
          </button>
        </div>
      </div>

      <div className="preference-card__body">
        <div className="preference-chip-grid" role="group" aria-labelledby={`${id}-label`}>
          {workPreferenceOptions.map((option) => {
            const isSelected = selectedOptionIds.has(option.id);
            return (
              <button
                key={option.id}
                type="button"
                className={isSelected ? "preference-chip-card preference-chip-card--selected" : "preference-chip-card"}
                aria-pressed={isSelected}
                onClick={() => handleToggle(option.id)}
              >
                <span className="preference-chip-card__check" aria-hidden="true" />
                <strong>{copy[option.labelKey]}</strong>
              </button>
            );
          })}
        </div>

        <div className="preference-custom">
          <label htmlFor={`${id}-custom`}>{copy.preferenceCustomLabel}</label>
          <input
            id={`${id}-custom`}
            value={customPreferenceText}
            placeholder={copy.preferenceCustomPlaceholder}
            onChange={(event) => updatePreferences(selectedOptionIds, event.target.value)}
          />
        </div>
      </div>
    </section>
  );
}

function useDebouncedValue(value, delay = 220) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

const locationSearchCache = new Map();

function formatCityOption(city) {
  const country = Country.getCountryByCode(city.countryCode)?.name || city.countryCode;
  const region = city.stateCode ? State.getStateByCodeAndCountry(city.stateCode, city.countryCode)?.name || city.stateCode : "";
  const displayName = [city.name, region, country].filter(Boolean).join(", ");

  return {
    city: city.name,
    region,
    country,
    latitude: city.latitude ? String(city.latitude) : "",
    longitude: city.longitude ? String(city.longitude) : "",
    displayName,
  };
}

function LocationAutocomplete({ id, label, hint, value, copy, onChange, onAction }) {
  const wrapperRef = useRef(null);
  const [query, setQuery] = useState(value?.displayName || "");
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedQuery = useDebouncedValue(query, 240);
  const allCities = useMemo(() => City.getAllCities(), []);
  const results = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    if (needle.length < 2) return [];
    if (locationSearchCache.has(needle)) return locationSearchCache.get(needle);

    try {
      const matches = allCities
        .filter((city) => city.name.toLowerCase().startsWith(needle))
        .slice(0, 10)
        .map(formatCityOption);
      locationSearchCache.set(needle, matches);
      return matches;
    } catch {
      return [];
    }
  }, [allCities, debouncedQuery]);

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) return;
    if (!allCities.length) {
      return;
    }
    const startTimer = window.setTimeout(() => {
      setIsLoading(true);
      setError("");
    }, 0);
    const timer = window.setTimeout(() => {
      setIsLoading(false);
      setActiveIndex(0);
    }, 120);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(timer);
    };
  }, [allCities.length, debouncedQuery]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const selectLocation = (location) => {
    onChange(location);
    setQuery(location.displayName);
    setIsOpen(false);
    onAction?.(copy.formatLocationSelected(location.displayName));
  };

  const clearLocation = () => {
    onChange(null);
    setQuery("");
    setIsOpen(false);
    onAction?.(copy.locationCleared);
  };

  const showResults = isOpen && debouncedQuery.trim().length >= 2;

  return (
    <section className="field-card field-card--compact location-card location-card--premium" ref={wrapperRef}>
      <div className="field-card__top location-card__top">
        <div>
          <label htmlFor={id}>{label}</label>
          <p>{hint}</p>
        </div>
        <div className="field-card__actions">
          <button type="button" onClick={clearLocation} disabled={!query && !value}>
            {copy.clear}
          </button>
        </div>
      </div>

      <div
        className={
          value?.displayName
            ? "location-autocomplete location-autocomplete--premium location-autocomplete--selected"
            : "location-autocomplete location-autocomplete--premium"
        }
      >
        <input
          id={id}
          value={query}
          placeholder={copy.locationSearchPlaceholder}
          autoComplete="off"
          aria-expanded={showResults}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            onChange(null);
          }}
          onKeyDown={(event) => {
            if (!showResults) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            }
            if (event.key === "Enter" && results[activeIndex]) {
              event.preventDefault();
              selectLocation(results[activeIndex]);
            }
            if (event.key === "Escape") {
              setIsOpen(false);
            }
          }}
        />
        {value?.displayName && (
          <div className="location-selected">
            <span>{copy.selected}</span>
            <strong>{value.displayName}</strong>
          </div>
        )}
        <p>{query.trim().length < 2 ? copy.locationTooShort : copy.locationSearchHint}</p>
        {showResults && (
          <div className="location-menu" role="listbox">
            {isLoading && <div className="location-menu__state">{copy.locationLoading}</div>}
            {error && <div className="location-menu__state location-menu__state--error">{copy.locationError}</div>}
            {!isLoading &&
              !error &&
              results.map((location, index) => (
                <button
                  key={`${location.displayName}-${location.latitude}-${location.longitude}`}
                  type="button"
                  className={index === activeIndex ? "location-menu__option location-menu__option--active" : "location-menu__option"}
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectLocation(location)}
                >
                  <span>{location.city}</span>
                  <small>{[location.region, location.country].filter(Boolean).join(", ")}</small>
                </button>
              ))}
            {!isLoading && !error && results.length === 0 && <div className="location-menu__state">{copy.noOptions}</div>}
          </div>
        )}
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
  locationSelection,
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
  onSetLocationSelection,
  onSetWorkPreferences,
  onClearAll,
  onSubmit,
  onNotice,
}) {
  const resumeJobPreview = resumeText.trim().length >= MINIMUM_CHARACTERS
    && locationSelection
    ? createJobRecommendations({
        jobDescription,
        targetLocation,
        targetLocationObject: locationSelection,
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

          <div className="preference-suite">
            <div className="preference-suite__grid">
              <LocationAutocomplete
                id="target-location"
                label={copy.targetLocation}
                hint={copy.targetLocationHint}
                value={locationSelection}
                copy={copy}
                onChange={onSetLocationSelection}
                onAction={onNotice}
              />

              <WorkPreferenceSelector
                id="work-preferences"
                label={copy.workPreferences}
                hint={copy.workPreferencesHint}
                value={workPreferences}
                copy={copy}
                onChange={onSetWorkPreferences}
                onAction={onNotice}
              />
            </div>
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

function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <button key={toast.id} className={`toast toast--${toast.type}`} type="button" onClick={() => onDismiss(toast.id)}>
          <strong>{toast.title}</strong>
          <span>{toast.message}</span>
        </button>
      ))}
    </div>
  );
}

function DashboardPage({ copy, onNavigate }) {
  return (
    <section className="dashboard-shell">
      <div className="dashboard-hero">
        <p className="eyebrow">{copy.dashboard}</p>
        <h1>Resume tools ready when you are.</h1>
        <p>Analyze fit, review a section-wise resume improvement plan, and check application readiness without creating an account.</p>
      </div>
      <div className="dashboard-grid">
        {[
          [copy.analyzer, "Run a resume-to-job analysis before applying.", "analyzer"],
          [copy.resumeBuilder, "View original resume context beside targeted improvement recommendations.", "resume-builder"],
          [copy.analytics, "Review fit score trends and improvement signals.", "analytics"],
          [copy.savedReports, "Return to downloadable report history when persistence is connected.", "saved-reports"],
        ].map(([title, body, route]) => (
          <button className="dashboard-card" type="button" key={title} onClick={() => onNavigate(route)}>
            <strong>{title}</strong>
            <span>{body}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function AnalyticsPage({ copy, report }) {
  return (
    <section className="dashboard-shell">
      <div className="dashboard-hero">
        <p className="eyebrow">{copy.analytics}</p>
        <h1>{report ? `${report.fitScore}% ${copy.fitScore}` : "No saved analytics yet"}</h1>
        <p>Run analyses to build score trends, keyword coverage, and resume readiness history.</p>
      </div>
    </section>
  );
}

function SavedReportsPage({ copy, onNavigate }) {
  return (
    <section className="dashboard-shell">
      <div className="dashboard-hero">
        <p className="eyebrow">{copy.savedReports}</p>
        <h1>{copy.noReport}</h1>
        <p>{copy.savedReportsBody}</p>
        <button className="primary-button primary-button--compact" type="button" onClick={() => onNavigate("analyzer")}>
          {copy.backToAnalyzer}
        </button>
      </div>
    </section>
  );
}

function OriginalResumePreview({ copy, resumeFile }) {
  return (
    <div className="resume-preview-frame resume-preview-frame--large">
      <p className="eyebrow">{copy.originalResume}</p>
      {resumeFile?.previewUrl ? (
        <iframe title="Original resume" src={resumeFile.previewUrl} />
      ) : (
        <div className="resume-preview-empty">{copy.previewUnavailable}</div>
      )}
    </div>
  );
}

function ResumeImprovementPlanPanel({ copy, report, onClose }) {
  const recommendations = report?.resumeRecommendations ?? [];

  return (
    <div className="optimized-preview-card optimized-preview-card--recommendations resume-plan-panel">
      <div className="recommendation-panel-heading resume-plan-panel__heading">
        <div>
          <p className="eyebrow">{copy.sectionWiseChanges}</p>
          <h2>{report?.targetTitle ?? copy.resumeOptimization}</h2>
        </div>
        <button className="secondary-button secondary-button--quiet" type="button" onClick={onClose}>
          {copy.closeImprovementPlan}
        </button>
      </div>

      <p className="resume-plan-panel__intro">{copy.improvementPlanIntro}</p>

      <div className="recommendation-card-list">
        {recommendations.length ? (
          recommendations.map((item) => {
            const priority = item.priority || "Medium";
            return (
              <article className={`recommendation-detail-card recommendation-detail-card--${priority.toLowerCase()}`} key={item.id}>
                <span className="recommendation-priority">{`${copy.priority}: ${priority}`}</span>
                <strong>{item.section}</strong>
                <dl>
                  <div>
                    <dt>{copy.currentText}</dt>
                    <dd>{item.currentText || item.currentIssue}</dd>
                  </div>
                  <div>
                    <dt>{copy.currentIssue}</dt>
                    <dd>{item.currentIssue}</dd>
                  </div>
                  <div>
                    <dt>{copy.improvedVersion}</dt>
                    <dd>{item.improvedVersion || item.recommendedChange}</dd>
                  </div>
                  <div>
                    <dt>{copy.reason}</dt>
                    <dd>{item.reason}</dd>
                  </div>
                </dl>
              </article>
            );
          })
        ) : (
          <p className="resume-plan-empty">{copy.noImprovementRecommendations}</p>
        )}
      </div>
    </div>
  );
}

function ResumeBuilderPage({
  copy,
  resumeFile,
  resumeBuilder,
  onBackToAnalyzer,
  onBackToResults,
  report,
}) {
  return (
    <section className="results-shell">
      <article className="resume-upgrade-card resume-improvement-view">
        <div className="resume-plan-titlebar">
          <div>
            <p className="eyebrow">{copy.resumeBuilder}</p>
            <h1>{copy.resumeImprovementPlan}</h1>
            <p>{copy.improvementPlanIntro}</p>
          </div>
          {report && resumeFile && (
            <button className="secondary-button secondary-button--quiet" type="button" onClick={onBackToResults}>
              {copy.closeImprovementPlan}
            </button>
          )}
        </div>
        {!resumeFile || !report ? (
          <div className="optimized-preview-card builder-start-card">
            <p className="eyebrow">{copy.resumeOptimization}</p>
            <h2>{copy.runAnalysis}</h2>
            <p>{copy.emptyResultsBody}</p>
            <button className="primary-button" type="button" onClick={onBackToAnalyzer}>
              {copy.backToAnalyzer}
            </button>
          </div>
        ) : resumeBuilder.status === "plan" || report ? (
          <div className="resume-preview-grid resume-preview-grid--comparison resume-improvement-grid">
            <OriginalResumePreview copy={copy} resumeFile={resumeFile} />
            <ResumeImprovementPlanPanel copy={copy} report={report} onClose={onBackToResults} />
          </div>
        ) : (
          <div className="optimized-preview-card builder-start-card">
          <p className="eyebrow">{copy.resumeBuilder}</p>
            <h2>{copy.runAnalysis}</h2>
            <p>{copy.improveBody}</p>
            <button className="primary-button" type="button" onClick={onBackToAnalyzer}>
              {copy.backToAnalyzer}
            </button>
          </div>
        )}
      </article>
    </section>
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

function ResultsPage({
  report,
  copy,
  isLoading,
  notice,
  onDownload,
  onChangeResume,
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
        <div className="build-cta-row">
          <button className="primary-button" type="button" onClick={onChangeResume}>
            {copy.buildOptimizedResume}
          </button>
          <div className="build-cta-text">
            <p className="eyebrow">{copy.resumeOptimization}</p>
            <p className="helper-text">{copy.improveQuestion} {copy.improveBody}</p>
          </div>
        </div>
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
          {(report.jobRecommendations ?? []).length ? (
            <div className="job-link-grid">
              {(report.jobRecommendations ?? []).map((job) => (
                <a key={`${job.platform}-${job.url}`} href={job.url} target="_blank" rel="noreferrer">
                  <span>{job.type ? `${job.platform} / ${job.type}` : job.platform}</span>
                  <strong>{job.title}</strong>
                  <small>{`${job.role ?? report.targetTitle} · ${job.location ?? "Selected location"} · ${job.availability ?? "Selected-city search"}`}</small>
                  <p>{job.description}</p>
                </a>
              ))}
            </div>
          ) : (
            <div className="job-empty-state">{copy.noJobsForLocation}</div>
          )}
        </article>
      </div>
    </section>
  );
}

function formatLocationSelection(selection) {
  return selection?.displayName || "";
}

function App() {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(getInitialPage);
  const [toasts, setToasts] = useState([]);
  const language = i18n.resolvedLanguage || i18n.language || "en";
  const [selectedMode, setSelectedMode] = useState("before");
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeStatus, setResumeStatus] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [locationSelection, setLocationSelection] = useState(null);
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
    pageCount: 0,
    resumeLanguage: "en",
  });
  const copy = useMemo(() => getUiCopy(language, t), [language, t]);
  const displayedReport = useMemo(() => (report ? localizeReport(report, t) : null), [report, t]);
  const targetLocation = useMemo(() => formatLocationSelection(locationSelection), [locationSelection]);
  const resumeReady = resumeText.trim().length >= MINIMUM_CHARACTERS;
  const jobReady = jobDescription.trim().length >= MINIMUM_CHARACTERS;
  const locationReady = Boolean(locationSelection?.city && locationSelection?.displayName);
  const canAnalyze = resumeReady && jobReady && locationReady && !isLoading && !isExtracting;
  const analyzeButtonText = copy.analyzeResume;

  const pushToast = useCallback((type, title, message) => {
    const id = crypto.randomUUID();
    setToasts((items) => {
      const alreadyVisible = items.some((item) => item.type === type && item.title === title && item.message === message);
      if (alreadyVisible) return items;
      return [...items, { id, type, title, message }].slice(-4);
    });
    window.setTimeout(() => {
      setToasts((items) => items.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const completion = useMemo(() => {
    let score = 0;
    if (resumeReady) score += 35;
    if (jobReady) score += 35;
    if (locationReady) score += 25;
    if (workPreferences.trim()) score += 5;
    return Math.min(score, 100);
  }, [resumeReady, jobReady, locationReady, workPreferences]);

  const payload = useMemo(
    () => ({
      mode: "before",
      resume: resumeText,
      resumeFileName: resumeFile?.name ?? "",
      jobDescription,
      targetLocation,
      targetLocationObject: locationSelection,
      workPreferences,
      language,
    }),
    [resumeText, resumeFile, jobDescription, targetLocation, locationSelection, workPreferences, language],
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
    const path = nextPage === "analyzer" ? "/" : `/${nextPage}`;
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    setPage(nextPage);
  };

  const resetResumeBuilder = () => {
    setResumeUpgrade((current) => {
      if (current.previewUrl) URL.revokeObjectURL(current.previewUrl);
      return {
        status: "idle",
        previewUrl: "",
        blob: null,
        edits: [],
        appliedCount: 0,
        pageCount: 0,
        resumeLanguage: "en",
      };
    });
  };

  const handleModeSelect = (modeId) => {
    const mode = modes.find((item) => item.id === modeId);
    setSelectedMode(mode?.id ?? "before");
    const modeTitle = copy[`mode_${modeId}_title`] ?? mode?.title ?? "Analysis";
    setNotice(t("status.modeSelected", { mode: modeTitle, defaultValue: `${modeTitle} selected.`, fallbackLng: false }));
  };

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setResumeFile(null);
      setResumeText("");
      setResumeStatus(t("status.uploadPdfOnly", { defaultValue: "Please upload a PDF resume.", fallbackLng: false }));
      return;
    }

    setIsExtracting(true);
    setResumeFile({ name: file.name, size: file.size, file, previewUrl: URL.createObjectURL(file) });
    setResumeText("");
    setResumeStatus(t("status.readingPdf", { defaultValue: "Reading resume text from PDF...", fallbackLng: false }));
    resetResumeBuilder();

    try {
      const extractedText = await extractPdfText(file);
      setResumeText(extractedText);

      if (extractedText.trim().length >= MINIMUM_CHARACTERS) {
        setResumeStatus(
          t("status.wordsExtractedFrom", {
            count: getWordCount(extractedText),
            file: file.name,
            defaultValue: `${getWordCount(extractedText)} words extracted from ${file.name}.`,
            fallbackLng: false,
          }),
        );
        setNotice(t("status.resumeUploaded", { defaultValue: "Resume PDF uploaded successfully.", fallbackLng: false }));
      } else {
        setResumeStatus(
          t("status.notEnoughText", {
            defaultValue:
              "I could not read enough text from this PDF. Try a text-based PDF instead of a scanned image PDF.",
            fallbackLng: false,
          }),
        );
        setNotice(
          t("status.pdfUploadedNotEnough", {
            defaultValue: "The PDF uploaded, but not enough readable text was found.",
            fallbackLng: false,
          }),
        );
      }
    } catch (error) {
      console.error("PDF extraction failed:", error);
      setResumeText("");
      setResumeStatus(
        t("status.resumeReadFailed", {
          defaultValue: "This PDF could not be read. Please upload a text-based PDF resume.",
          fallbackLng: false,
        }),
      );
      setNotice(t("status.uploadFailed", { defaultValue: "Resume upload failed. Please try another PDF.", fallbackLng: false }));
    } finally {
      setIsExtracting(false);
    }
  };

  const handleRemoveResume = () => {
    setResumeFile(null);
    setResumeText("");
    setResumeStatus("");
    resetResumeBuilder();
    setNotice(t("status.resumeRemoved", { defaultValue: "Resume PDF removed.", fallbackLng: false }));
  };

  const handleClearAll = () => {
    setResumeFile(null);
    setResumeText("");
    setResumeStatus("");
    setJobDescription("");
    setLocationSelection(null);
    setWorkPreferences("");
    setReport(null);
    resetResumeBuilder();
    setNotice(
      t("status.formCleared", {
        defaultValue: "Form cleared. Upload your resume PDF, add the job description, and select a city to start again.",
        fallbackLng: false,
      }),
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canAnalyze) {
      const message = !locationReady
        ? t("status.locationRequired", {
            defaultValue: "Select the job city from the location suggestions before analyzing.",
            fallbackLng: false,
          })
        : t("status.needMaterials", {
            defaultValue: "Upload a readable PDF resume, add at least 60 characters of job description, and select a job city.",
            fallbackLng: false,
          });
      setNotice(message);
      pushToast("error", copy.analyzeResume, message);
      return;
    }

    setIsLoading(true);
    setNotice("");
    setReport(null);
    resetResumeBuilder();
    navigate("results");

    const localReport = createReport(payload);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/analyze`, payload);
      const analysis = response.data.analysis ?? localReport;
      const nextReport = {
        ...analysis,
        jobRecommendations: analysis.jobRecommendations?.length
          ? analysis.jobRecommendations
          : createJobRecommendations({
              jobDescription,
              targetLocation,
              targetLocationObject: locationSelection,
              workPreferences,
            }),
      };
      setReport(nextReport);
      const message = t("status.analysisComplete", { defaultValue: "Analysis complete.", fallbackLng: false });
      setNotice(message);
      pushToast("success", copy.analysisResults, message);
    } catch (error) {
      console.error("Error:", error);
      setReport(localReport);
      const message = t("status.backendFallback", {
        defaultValue: "Backend is not reachable, so I generated the analysis in the frontend.",
        fallbackLng: false,
      });
      setNotice(message);
      pushToast("error", copy.analysisResults, message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!report) return;

    const blob = createReportPdfBlob(localizeReport(report, t), copy);
    downloadBlob(blob, `resume-analysis-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    setNotice(t("status.reportDownloaded", { defaultValue: "PDF report downloaded.", fallbackLng: false }));
  };

  const handleChangeResume = () => {
    if (!report || !resumeText) return;
    setResumeUpgrade((current) => {
      if (current.previewUrl) URL.revokeObjectURL(current.previewUrl);
      return { ...current, status: "plan", previewUrl: "", blob: null, appliedCount: 0 };
    });
    navigate("resume-builder");
    setNotice(copy.improvementPlanReady);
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
        onLanguageChange={(nextLanguage) => {
          i18n.changeLanguage(nextLanguage);
          setNotice(
            t("status.languageChanged", {
              language: languageOptions.find((option) => option.id === nextLanguage)?.label ?? nextLanguage,
              defaultValue: "Language changed.",
              lng: nextLanguage,
              fallbackLng: false,
            }),
          );
        }}
        onNavigate={navigate}
      />

      {page === "dashboard" ? (
        <DashboardPage copy={copy} onNavigate={navigate} />
      ) : page === "analytics" ? (
        <AnalyticsPage copy={copy} report={displayedReport} />
      ) : page === "saved-reports" ? (
        <SavedReportsPage copy={copy} onNavigate={navigate} />
      ) : page === "resume-builder" ? (
        <ResumeBuilderPage
          copy={copy}
          resumeFile={resumeFile}
          resumeBuilder={resumeUpgrade}
          onBackToAnalyzer={() => navigate("analyzer")}
          onBackToResults={() => navigate("results")}
          report={displayedReport}
        />
      ) : page === "results" ? (
        <ResultsPage
          report={displayedReport}
          copy={copy}
          isLoading={isLoading}
          notice={notice}
          onDownload={handleDownload}
          onChangeResume={handleChangeResume}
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
          locationSelection={locationSelection}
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
          onSetLocationSelection={setLocationSelection}
          onSetWorkPreferences={setWorkPreferences}
          onClearAll={handleClearAll}
          onSubmit={handleSubmit}
          onNotice={setNotice}
        />
      )}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </main>
  );
}

export default App;
