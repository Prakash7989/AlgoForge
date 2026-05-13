const aiService = require('./aiService');
const languageConfig = require('../utils/languageConfig');

async function executeCode(code, language, io, problemDescription = "", input = "") {
  const config = languageConfig[language];
  if (!config) {
    io.emit('terminal:output', `Error: Unsupported language "${language}"\n`);
    throw new Error('Unsupported language');
  }

  try {
    io.emit('terminal:clear');
    io.emit('execution:status', { status: 'running' });
    io.emit('terminal:output', `Simulating execution with Gemini AI...\n`);

    const result = await aiService.simulateExecution(code, config.name, problemDescription, input);
    
    if (result.stdout) {
      io.emit('terminal:output', result.stdout);
    }
    
    if (result.stderr) {
      io.emit('terminal:output', `\n[STDERR]\n${result.stderr}\n`);
    }

    if (!result.stdout && !result.stderr) {
      io.emit('terminal:output', 'Execution finished with no output.\n');
    }

    io.emit('execution:status', { status: 'completed' });
    
    return { 
      output: result.stdout || result.stderr,
      exitCode: result.exitCode
    };

  } catch (err) {
    console.error('AI Execution Error:', err.message);
    io.emit('execution:status', { status: 'error' });
    io.emit('terminal:output', `\nError: AI simulation failed: ${err.message}\n`);
    throw err;
  }
}

async function getSubmissionFeedback(code, language, problemDescription, status, passedCases, totalCases) {
  return await aiService.generateSubmissionFeedback(code, language, problemDescription, status, passedCases, totalCases);
}

module.exports = { executeCode, getSubmissionFeedback };

