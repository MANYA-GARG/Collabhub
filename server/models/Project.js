import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  workspace: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  columns: [{
    name: {
      type: String,
      required: true
    },
    order: {
      type: Number,
      required: true
    },
    color: {
      type: String,
      default: '#6366f1'
    }
  }]
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);