const express = require('express');
const router = express.Router();
const Test = require('../models/Test');
const QuizSubmission = require('../models/QuizSubmission');
const { generateQuestions } = require('../utils/gemini_helper');
const ensureAuth = require('../utils/ensureAuth');

// teacher dashboard
router.get('/dashboard', ensureAuth, async (req, res) => {
  if (req.user.role !== 'teacher') return res.status(403).send('Forbidden');
  const tests = await Test.find({ teacher: req.user._id }).sort({ createdAt: -1 });
  res.render('dashboard_teacher', { user: req.user, tests });
});

// create test page
router.get('/create', ensureAuth, (req, res) => {
  if (req.user.role !== 'teacher') return res.status(403).send('Forbidden');
  res.render('create_test', { user: req.user });
});

router.post('/create', ensureAuth, async (req, res) => {
  if (req.user.role !== 'teacher') return res.status(403).send('Forbidden');
  try {
    const { title, topic, syllabus, durationMinutes, numQuestions } = req.body;
    // Generate questions using Gemini helper (falls back to dummy generator)
    const questions = await generateQuestions({ topic, syllabus, numQuestions: Number(numQuestions) });
    const t = new Test({
      teacher: req.user._id,
      title,
      topic,
      syllabus,
      durationMinutes: Number(durationMinutes),
      questions
    });
    await t.save();
    res.redirect('/teacher/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating test');
  }
});

// view performance for a test
router.get('/performance/:testId', ensureAuth, async (req, res) => {
  if (req.user.role !== 'teacher') return res.status(403).send('Forbidden');
  const test = await Test.findOne({ testId: req.params.testId, teacher: req.user._id });
  if (!test) return res.status(404).send('Test not found');
  const submissions = await QuizSubmission.find({ test: test._id }).populate('student').sort({ submittedAt: -1 });
  res.render('teacher_performance', { user: req.user, test, submissions });
});

module.exports = router;