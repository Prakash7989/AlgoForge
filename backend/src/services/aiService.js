const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require('path');
const dotenv = require('dotenv');

// Ensure env is loaded before anything else
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const GEMINI_MODEL = "gemini-2.0-flash"; 
const FALLBACK_MODEL = "gemini-flash-latest";

let genAI;

/**
 * Lazy-loads the Gemini model instance.
 * @returns {import("@google/generative-ai").GenerativeModel}
 */
const getGenAI = () => {
    if (!genAI) {
        const apiKey = process.env.ALGO_GEMINI_KEY?.trim();
        if (!apiKey) {
            console.error("CRITICAL: ALGO_GEMINI_KEY not found in environment.");
            throw new Error("ALGO_GEMINI_KEY is missing. Check your .env file.");
        }
        genAI = new GoogleGenerativeAI(apiKey);
    }
    return genAI;
};

/**
 * Generates a DSA problem using Gemini.
 * @param {string} topic 
 * @param {string} difficulty 
 * @param {string} userPrompt - Optional natural language prompt from user
 */
async function generateProblem(topic, difficulty, userPrompt = null) {
    const ai = getGenAI();
    let lastError;

    // Try primary then multiple fallbacks
    for (const modelName of [GEMINI_MODEL, FALLBACK_MODEL, "gemini-pro-latest"]) {
        try {
            const aiModel = ai.getGenerativeModel({ model: modelName });
            
            const prompt = userPrompt ? `
                The user wants a DSA problem based on this request: "${userPrompt}"
                Generate a suitable problem following the structure below.
            ` : `
                Generate a ${difficulty} DSA problem on the topic: ${topic}.
            `;

            const fullPrompt = `
                You are an expert DSA problem setter.
                ${prompt}
                
                CRITICAL: Return ONLY valid JSON.
                JSON Structure:
                {
                    "title": "string",
                    "difficulty": "Easy" | "Medium" | "Hard",
                    "topic": "string",
                    "description": "HTML-formatted problem description",
                    "examples": [
                        { "input": "string", "output": "string", "explanation": "string" }
                    ],
                    "constraints": ["string"],
                    "test_cases": [
                        { "input": "string", "expected_output": "string" }
                    ]
                }
            `;

            const result = await aiModel.generateContent(fullPrompt);
            const response = await result.response;
            let text = response.text().trim();
            
            // Comprehensive JSON extraction
            const jsonStart = text.indexOf('{');
            const jsonEnd = text.lastIndexOf('}');
            if (jsonStart !== -1 && jsonEnd !== -1) {
                text = text.slice(jsonStart, jsonEnd + 1);
            }
            
            return JSON.parse(text);
        } catch (err) {
            lastError = err;
            console.warn(`Gemini Attempt with ${modelName} failed:`, err.message);
            if (modelName === "gemini-pro-latest") break;
        }
    }

    console.error("Gemini Error [generateProblem] All models failed:", lastError);
    throw new Error("Failed to generate problem via Gemini AI.");
}

/**
 * Streams a hint for a problem via SSE.
 * @param {string} problemDescription 
 * @param {object} res - Express response object
 */
async function streamHint(problemDescription, res) {
    const ai = getGenAI();
    const prompt = `
        Problem Description: ${problemDescription}
        Task: Provide a helpful hint to guide the user without giving away the full solution.
        Keep it concise and encouraging.
    `;

    try {
        // Try fallback directly for hints if primary is likely overloaded, 
        // or just use a similar retry logic. For simplicity, we'll try primary then fallback.
        let result;
        try {
            const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
            result = await model.generateContentStream(prompt);
        } catch (e) {
            console.warn("Hint primary failed, using fallback:", e.message);
            const model = ai.getGenerativeModel({ model: FALLBACK_MODEL });
            result = await model.generateContentStream(prompt);
        }

        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
        }

        res.write("data: [DONE]\n\n");
        res.end();
    } catch (err) {
        console.error("Gemini Error [streamHint]:", err.message);
        res.write(`data: ${JSON.stringify({ error: "Hint streaming failed" })}\n\n`);
        res.end();
    }
}

/**
 * Simulates code execution using Gemini.
 * @param {string} code 
 * @param {string} language 
 * @param {string} problemDescription
 * @returns {Promise<object>} - { stdout, stderr, exitCode }
 */
async function simulateExecution(code, language, problemDescription, input = "") {
    const ai = getGenAI();
    let lastError;

    for (const modelName of [GEMINI_MODEL, FALLBACK_MODEL, "gemini-pro-latest"]) {
        try {
            const aiModel = ai.getGenerativeModel({ model: modelName });

            const prompt = `
                You are an expert ${language} runtime and compiler.
                
                TASK:
                1. Parse and "execute" the provided code in your mind.
                2. Consider the Problem Description for context on inputs (test cases).
                3. Predict exactly what would be printed to stdout and stderr if this code was run in a real ${language} environment.
                4. If the code has syntax errors or runtime errors, provide them in the stderr field.
                5. Return a valid JSON object.

                INPUTS:
                - Language: ${language}
                - Problem Context: ${problemDescription}
                - Input for this run: ${input}
                - Code to Execute:
                \`\`\`${language}
                ${code}
                \`\`\`

                JSON STRUCTURE:
                {
                    "stdout": "string",
                    "stderr": "string",
                    "exitCode": number
                }

                CRITICAL: Return ONLY the JSON object. Do not explain your thought process.
            `;

            const result = await aiModel.generateContent(prompt);
            const response = await result.response;
            let text = response.text().trim();

            const jsonStart = text.indexOf('{');
            const jsonEnd = text.lastIndexOf('}');
            if (jsonStart !== -1 && jsonEnd !== -1) {
                text = text.slice(jsonStart, jsonEnd + 1);
            }

            return JSON.parse(text);
        } catch (err) {
            lastError = err;
            console.warn(`Gemini Simulation Attempt with ${modelName} failed:`, err.message);
            if (modelName === "gemini-pro-latest") break;
        }
    }

    console.error("Gemini Error [simulateExecution] All models failed:", lastError);
    return {
        stdout: "",
        stderr: `AI Simulation Error: ${lastError.message}`,
        exitCode: 1
    };
}

/**
 * Generates feedback for a code submission.
 * @param {string} code 
 * @param {string} language 
 * @param {string} problemDescription 
 * @param {string} status - 'Accepted' or 'Wrong Answer'
 * @param {number} passedCases 
 * @param {number} totalCases 
 * @returns {Promise<string>}
 */
async function generateSubmissionFeedback(code, language, problemDescription, status, passedCases, totalCases) {
    const ai = getGenAI();
    const prompt = `
        You are an expert DSA mentor.
        The user has submitted code for a problem.
        
        SUBMISSION DETAILS:
        - Language: ${language}
        - Status: ${status}
        - Test Cases Passed: ${passedCases}/${totalCases}
        - Problem Description: ${problemDescription}
        - Submitted Code:
        \`\`\`${language}
        ${code}
        \`\`\`
        
        TASK:
        Provide concise, constructive feedback to the user.
        If they passed, congratulate them and briefly mention if there's a more optimal way (time/space complexity).
        If they failed, guide them towards the correct logic without giving the full code. Mention potential edge cases they might have missed.
        Keep it to 2-3 sentences.
    `;

    try {
        const model = ai.getGenerativeModel({ model: FALLBACK_MODEL });
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
    } catch (err) {
        console.error("Gemini Error [generateSubmissionFeedback]:", err.message);
        return "Submission processed. Keep practicing!";
    }
}

module.exports = { generateProblem, streamHint, simulateExecution, generateSubmissionFeedback };

