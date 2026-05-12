const executionService = require('../services/executionService');
const db = require('../config/db');

const executeCode = async (req, res, next) => {
  const { code, language, problemId } = req.body;
  const io = req.app.get('io');

  try {
    let problemDescription = "";
    if (problemId) {
      const [rows] = await db.execute('SELECT description FROM problems WHERE id = ?', [problemId]);
      if (rows.length > 0) {
        problemDescription = rows[0].description;
      }
    }

    const result = await executionService.executeCode(code, language, io, problemDescription);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { executeCode };
