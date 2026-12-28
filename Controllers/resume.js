const mongoose = require("mongoose");
const ResumeModel = require("../Models/resume");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const path = require("path");
const fs = require("fs");
const { CohereClient } = require("cohere-ai");

const cohere = new CohereClient({
    token: process.env.COHERE_API_KEY
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
        cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed"), false);
    }
};

exports.upload = multer({ storage, fileFilter });

// Resume analysis
exports.addResume = async (req, res) => {
    let parser;
    let pdfPath;

    try {
        const { job_desc, user } = req.body;

       
        console.log("Received user:", user);
    console.log("User type:", typeof user);

    if (!user || !mongoose.isValidObjectId(user)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID"
        });
    }


        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF resume."
            });
        }

        pdfPath = req.file.path;

        if (!job_desc || !job_desc.trim()) {
            return res.status(400).json({
                message: "Please enter a job description."
            });
        }

        if (!process.env.COHERE_API_KEY) {
            throw new Error("COHERE_API_KEY is missing from .env");
        }

  
        const dataBuffer = fs.readFileSync(pdfPath);

        parser = new PDFParse({ data: dataBuffer });
        const pdfData = await parser.getText();
        const resumeText = pdfData.text;

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({
                message: "No readable text found in the PDF."
            });
        }

        const prompt = `
You are a resume screening assistant.

Compare the resume with the job description.
Give a match score from 0 to 100 and feedback
about matching skills, missing skills, and improvements.

Resume:
${resumeText}

Job Description:
${job_desc}

Return the response in this exact format:
Score: 75
Reason: Brief explanation of the score and feedback.
`;

        const response = await cohere.chat({
            model: "command-a-03-2025",
            message: prompt
        });

        const result = response.text;

        if (!result) {
            throw new Error("Cohere returned an empty response.");
        }

        console.log("Resume analysis:", result);

        
        const match = result.match(/Score\s*:\s*(\d{1,3})/i);
        const score = match ? Number(match[1]) : null;

        
        const reasonMatch = result.match(
            /Reason\s*:\s*([\s\S]*)/i
        );

        const reason = reasonMatch
            ? reasonMatch[1].trim()
            : result.trim();

        if (score === null || score < 0 || score > 100) {
            return res.status(502).json({
                message: "Could not extract a valid score from the AI response.",
                analysis: result
            });
        }

        
        const newResume = new ResumeModel({
            user,
            resume_name: req.file.originalname,
            job_desc,
            score,
            feedback: reason
        });

        await newResume.save();

        return res.status(200).json({
            message: "Your analysis is ready and saved successfully.",
            data: newResume
        });

    } 
    catch (err) {
      console.error("Resume analysis error:", err);

      return res.status(500).json({error: "Server error",message: err.message});

  }
}
exports.getAllResumesForUser = async (req, res) => {
    try {
        const { user } = req.params;

        const resumes = await ResumeModel.find({ user: user })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Your Previous History",
            resume: resumes
        });

    } catch (err) {
        console.error("Get user resumes error:", err);

        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

exports.getResumeForAdmin = async (req, res) => {
    try {
        const resumes = await ResumeModel.find({})
            .sort({ createdAt: -1 }).populate('user');

        return res.status(200).json({
            success: true,
            message: "Fetched All History",
            resume: resumes
        });

    } catch (err) {
        console.error("Get all resumes error:", err);

        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


