
const express = require("express");
const router = express.Router();
const ResumeController = require('../Controllers/resume');
const { upload, addResume } = require("../Controllers/resume.js");

router.post("/addResume", upload.single("resume"), ResumeController.addResume);
router.get('/get/:user',ResumeController.getAllResumesForUser);
router.get('/get',ResumeController.getResumeForAdmin);
module.exports = router;
