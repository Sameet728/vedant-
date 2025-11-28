const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const questionSchema = new mongoose.Schema({
  text: String,
  options: [String],
  correctIndex: Number // stored for teacher only; students won't see this in UI
});

const testSchema = new mongoose.Schema({
  testId: { type: String, default: () => uuidv4().split('-')[0] },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: String,
  topic: String,
  syllabus: String,
  durationMinutes: Number,
  questions: [questionSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Test', testSchema);