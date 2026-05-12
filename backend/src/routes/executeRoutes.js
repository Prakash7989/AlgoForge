const express = require('express');
const executeController = require('../controllers/executeController');
const router = express.Router();

router.post('/', executeController.executeCode);

module.exports = router;
