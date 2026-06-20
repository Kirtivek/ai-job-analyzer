const express = require("express");
const { generateResume } = require("../controllers/resumeController");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();

router.post("/generate-resume", asyncHandler(generateResume));

module.exports = { resumeRouter: router };
