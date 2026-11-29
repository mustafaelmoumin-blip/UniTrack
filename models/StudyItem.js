const mongoose = require('mongoose');

// One study item can represent an assignment, test, or catch-up task.
const studyItemSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Assignment', 'Test', 'Catch-up'],
    required: true
  },
  course: {
    type: String,
    required: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Not started', 'In progress', 'Completed'],
    default: 'Not started'
  },
  notes: {
    type: String,
    trim: true
  }
});

module.exports = mongoose.model('StudyItem', studyItemSchema);
