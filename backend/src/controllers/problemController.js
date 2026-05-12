const db = require('../config/db');
const aiService = require('../services/aiService');

const generateProblem = async (req, res, next) => {
  const { topic, difficulty, prompt } = req.body;
  try {
    const problem = await aiService.generateProblem(topic || 'Array', difficulty || 'Easy', prompt);
    
    const [result] = await db.execute(
      'INSERT INTO problems (title, difficulty, topic, description, examples, constraints, test_cases) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        problem.title,
        problem.difficulty,
        problem.topic,
        problem.description,
        JSON.stringify(problem.examples),
        JSON.stringify(problem.constraints),
        JSON.stringify(problem.test_cases)
      ]
    );

    res.status(201).json({ ...problem, id: result.insertId });
  } catch (err) {
    next(err);
  }
};

const safeParse = (data) => {
  if (typeof data !== 'string') return data;
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
};

const getAllProblems = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM problems ORDER BY created_at DESC');
    res.json(rows.map(row => ({
      ...row,
      examples: safeParse(row.examples),
      constraints: safeParse(row.constraints),
      test_cases: safeParse(row.test_cases)
    })));
  } catch (err) {
    next(err);
  }
};

const getProblemById = async (req, res, next) => {
  try {
    const [rows] = await db.execute('SELECT * FROM problems WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Problem not found' });
    
    const row = rows[0];
    res.json({
      ...row,
      examples: safeParse(row.examples),
      constraints: safeParse(row.constraints),
      test_cases: safeParse(row.test_cases)
    });
  } catch (err) {
    next(err);
  }
};

const getHint = async (req, res, next) => {
  try {
    const [problems] = await db.execute('SELECT description FROM problems WHERE id = ?', [req.params.id]);
    if (problems.length === 0) return res.status(404).json({ error: 'Problem not found' });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    await aiService.streamHint(problems[0].description, res);
  } catch (err) {
    next(err);
  }
};

const deleteProblem = async (req, res, next) => {
  try {
    await db.execute('DELETE FROM problems WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Problem deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { generateProblem, getAllProblems, getProblemById, getHint, deleteProblem };
