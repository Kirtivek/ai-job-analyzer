const { z } = require("zod");
const { generateOptimizedResume } = require("../services/resumeService");
const { AppError } = require("../utils/appError");

const generateResumeSchema = z.object({
  extractedResumeText: z.string().min(60),
  selectedTemplate: z.string().min(2),
  analysisSuggestions: z.record(z.any()).optional().default({}),
  jobDescription: z.string().optional().default(""),
  selectedRecommendationIds: z.array(z.string()).optional().default([]),
});

async function generateResume(req, res) {
  const parsed = generateResumeSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || "Resume text is required.", 400, "VALIDATION_ERROR");
  }

  res.json(generateOptimizedResume(parsed.data));
}

module.exports = { generateResume };
