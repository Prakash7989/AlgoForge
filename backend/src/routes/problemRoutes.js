const express = require('express');
const problemController = require('../controllers/problemController');
const router = express.Router();

router.post('/generate', problemController.generateProblem);
router.get('/', problemController.getAllProblems);
router.get('/:id', problemController.getProblemById);
router.delete('/:id', problemController.deleteProblem);
router.post('/:id/hint', problemController.getHint);

module.exports = router;
