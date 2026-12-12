const mongoose = require('mongoose');

const INQUIRY_STATUSES = ['New', 'Contacted', 'Proposal Sent', 'Closed'];

const inquirySchema = new mongoose.Schema(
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
    organization: {
      type: String,
      trim: true,
      default: '',
      maxlength: 160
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
    inquiryType: {
      type: String,
      trim: true,
      default: 'Software / Web / AI Project',
      maxlength: 140
    },
    budgetOrBatch: {
      type: String,
      trim: true,
      default: '',
      maxlength: 200
    },
    requirements: {
      type: String,
      required: [true, 'Project or collaboration requirements are required'],
      trim: true,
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
      enum: INQUIRY_STATUSES,
      default: 'New'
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

inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ email: 1 });

const Inquiry = mongoose.model('Inquiry', inquirySchema);
Inquiry.INQUIRY_STATUSES = INQUIRY_STATUSES;

module.exports = Inquiry;
