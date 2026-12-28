

const mongoose =require('mongoose')


mongoose.connect(process.env.MONGO_URI)
.then((res)=>{
    console.log("Database connected successfully")
})
.catch(err=>{
    console.log("Something Error",err)
})



















{/*    contoller resume.js

const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const path = require("path");
const fs = require("fs");
const { CohereClient } = require("cohere-ai");

const cohere = new CohereClient({
    token: process.env.COHERE_API_KEY
});

// Multer configuration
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

// Resume analysis controller
exports.addResume = async (req, res) => {
    let parser;

    try {
        const { job_desc, user } = req.body;

        // Check uploaded file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF resume."
            });
        }

        // Check job description
        if (!job_desc || !job_desc.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a job description."
            });
        }

        // Check API key
        if (!process.env.COHERE_API_KEY) {
            throw new Error(
                "COHERE_API_KEY is missing from your .env file."
            );
        }

        // Extract text from PDF
        const pdfPath = req.file.path;
        const dataBuffer = fs.readFileSync(pdfPath);

        parser = new PDFParse({ data: dataBuffer });
        const pdfData = await parser.getText();
        const resumeText = pdfData.text;

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({
                success: false,
                message: "No readable text found in the PDF."
            });
        }

        console.log("PDF text extracted successfully.");

                const prompt = `
You are an expert resume screening assistant.

Analyze the resume against the job description.
Give a match score out of 100, matching skills,
missing skills, improvement suggestions, and a final recommendation.

RESUME:
${resumeText}

JOB DESCRIPTION:
${job_desc}
`;

        console.log("Calling Cohere API...");

        const response = await cohere.chat({
            model: "command-a-03-2025",
            message: prompt
        });

        const result = response.text;

        if (!result) {
            throw new Error("Cohere returned an empty response.");
        }

        console.log("Resume analysis completed.");

        return res.status(200).json({
            success: true,
            message: "Resume analyzed successfully.",
            user: user || null,
            analysis: result
        });

    } catch (err) {
        console.error("Resume analysis error:", err);

        return res.status(500).json({
            success: false,
            message: err.message || "Resume analysis failed."
        });

    } finally {
        if (parser) {
            try {
                await parser.destroy();
            } catch (cleanupError) {
                console.error("PDF cleanup error:", cleanupError.message);
            }
        }
    }
};
*/}



