const express = require('express');
const router = express.Router();
const Test = require('../models/Test');
const QuizSubmission = require('../models/QuizSubmission');
const ensureAuth = require('../utils/ensureAuth');

// student dashboard
router.get('/dashboard', ensureAuth, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).send('Forbidden');
  res.render('dashboard_student', { user: req.user });
});

// enter test id page
router.get('/join', ensureAuth, (req, res) => {
  if (req.user.role !== 'student') return res.status(403).send('Forbidden');
  res.render('join_test', { user: req.user });
});

router.post('/join', ensureAuth, async (req, res) => {
  const { testId } = req.body;
  const test = await Test.findOne({ testId });
  if (!test) return res.send('Test not found');
  // save startTime in session
  req.session.testStart = { testId: test.testId, startedAt: Date.now(), testDbId: test._id };
  res.redirect(`/student/take/${test.testId}`);
});

// take test
router.get('/take/:testId', ensureAuth, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).send('Forbidden');
  const test = await Test.findOne({ testId: req.params.testId });
  if (!test) return res.send('Test not found');
  res.render('take_test', { user: req.user, test });
});

// submit test
router.post('/submit/:testId', ensureAuth, async (req, res) => {
  try {
    const test = await Test.findOne({ testId: req.params.testId });
    if (!test) return res.status(404).send('Test not found');
    const answers = req.body.answers || {}; // expect object { '0': '2', '1': '0' }
    const formatted = Object.keys(answers).map(k => ({ questionIndex: Number(k), selectedIndex: Number(answers[k]) }));
    const start = req.session.testStart && req.session.testStart.testId === test.testId ? req.session.testStart.startedAt : Date.now();
    const timeTaken = Math.floor((Date.now() - start) / 1000);
    // compute score (simple)
    let score = 0;
    formatted.forEach(a => {
      const correct = test.questions[a.questionIndex] && test.questions[a.questionIndex].correctIndex;
      if (typeof correct === 'number' && correct === a.selectedIndex) score++;
    });
    const submission = new QuizSubmission({
      test: test._id,
      student: req.user._id,
      answers: formatted,
      timeTakenSeconds: timeTaken,
      score
    });
    await submission.save();
    res.render('results', { user: req.user, test, submission });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error submitting test');
  }
});

module.exports = router;