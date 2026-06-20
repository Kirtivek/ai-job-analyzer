const { z } = require("zod");
const { analyzeApplication, MINIMUM_CHARACTERS } = require("../services/analysisService");
const { AppError } = require("../utils/appError");

const analyzeSchema = z.object({
  mode: z.string().optional(),
  resume: z.string().min(MINIMUM_CHARACTERS),
  resumeFileName: z.string().optional(),
  jobDescription: z.string().min(MINIMUM_CHARACTERS),
  targetLocation: z.string().min(2),
  targetLocationObject: z.object({
    city: z.string().min(1),
    region: z.string().optional().default(""),
    country: z.string().optional().default(""),
    latitude: z.union([z.string(), z.number()]).optional().default(""),
    longitude: z.union([z.string(), z.number()]).optional().default(""),
    displayName: z.string().min(2),
  }),
  workPreferences: z.string().optional(),
  language: z.string().optional(),
});

async function analyze(req, res) {
  const parsed = analyzeSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError("Resume, job description, and selected job location are required.", 400, "VALIDATION_ERROR");
  }

  res.json({
    message: "Analysis completed",
    analysis: analyzeApplication(parsed.data),
  });
}

module.exports = { analyze };
