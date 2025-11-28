const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  test: { type: mongoose.Schema.Types.ObjectId, ref: 'Test' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  answers: [{ questionIndex: Number, selectedIndex: Number }],
  timeTakenSeconds: Number,
  score: Number,
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('QuizSubmission', submissionSchema);