const db = require('../config/db');
const executionService = require('../services/executionService');

const submitCode = async (req, res, next) => {
  const { code, language, problemId } = req.body;
  const io = req.app.get('io');

  try {
    const [rows] = await db.execute('SELECT test_cases FROM problems WHERE id = ?', [problemId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Problem not found' });

    const testCases = JSON.parse(rows[0].test_cases);
    let passedCases = 0;
    let status = 'Accepted';

    for (const testCase of testCases) {
      // For submission, we run against each test case.
      // A more optimized version would run them all in one container or parallel.
      const result = await executionService.executeCode(code, language, io);
      if (result.output.trim() === testCase.expected_output.trim()) {
        passedCases++;
      } else {
        status = 'Wrong Answer';
      }
    }

    await db.execute(
      'INSERT INTO submissions (problem_id, language, code, status, passed_cases, total_cases) VALUES (?, ?, ?, ?, ?, ?)',
      [problemId, language, code, status, passedCases, testCases.length]
    );

    res.json({ status, passedCases, totalCases: testCases.length });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitCode };
