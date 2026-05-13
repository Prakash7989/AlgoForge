const db = require('../config/db');
const executionService = require('../services/executionService');

const submitCode = async (req, res, next) => {
  const { code, language, problemId } = req.body;
  const io = req.app.get('io');

  try {
    const [rows] = await db.execute('SELECT test_cases, description FROM problems WHERE id = ?', [problemId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Problem not found' });

    const testCases = typeof rows[0].test_cases === 'string' 
      ? JSON.parse(rows[0].test_cases) 
      : rows[0].test_cases;
    const description = rows[0].description;
    let passedCases = 0;
    let status = 'Accepted';

    for (const testCase of testCases) {
      // For submission, we run against each test case.
      const result = await executionService.executeCode(code, language, io, description, testCase.input);
      if (result.output && result.output.trim() === testCase.expected_output.trim()) {
        passedCases++;
      } else {
        status = 'Wrong Answer';
      }
    }

    const feedback = await executionService.getSubmissionFeedback(code, language, description, status, passedCases, testCases.length);

    await db.execute(
      'INSERT INTO submissions (problem_id, language, code, status, passed_cases, total_cases, feedback) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [problemId, language, code, status, passedCases, testCases.length, feedback]
    );

    res.json({ status, passedCases, totalCases: testCases.length, feedback });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitCode };
