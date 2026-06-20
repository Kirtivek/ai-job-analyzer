const express = require("express");
const { analyze } = require("../controllers/analysisController");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();

router.post("/analyze", asyncHandler(analyze));

module.exports = { analysisRouter: router };
