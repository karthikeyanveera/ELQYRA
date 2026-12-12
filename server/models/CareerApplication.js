const mongoose = require('mongoose');

const CAREER_STATUSES = ['Received', 'Shortlisted', 'Interview', 'Selected', 'Archived'];

const careerApplicationSchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 120
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      maxlength: 160
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 40
    },
    role: {
      type: String,
      required: [true, 'Role selection is required'],
      trim: true,
      maxlength: 140
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300
    },
    coverNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: 4000
    },
    preferredChannel: {
      type: String,
      trim: true,
      default: 'Direct Portal',
      maxlength: 60
    },
    status: {
      type: String,
      enum: CAREER_STATUSES,
      default: 'Received'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

careerApplicationSchema.index({ createdAt: -1 });
careerApplicationSchema.index({ email: 1 });

const CareerApplication = mongoose.model('CareerApplication', careerApplicationSchema);
CareerApplication.CAREER_STATUSES = CAREER_STATUSES;

module.exports = CareerApplication;
