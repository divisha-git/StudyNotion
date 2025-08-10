import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'completed', 'cancelled', 'expired', 'suspended'],
    default: 'pending'
  },
  payment: {
    amount: {
      type: Number,
      required: [true, 'Payment amount is required']
    },
    currency: {
      type: String,
      default: 'USD'
    },
    method: {
      type: String,
      enum: ['stripe', 'razorpay', 'paypal', 'free', 'coupon'],
      required: [true, 'Payment method is required']
    },
    transactionId: String,
    paymentIntentId: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    paidAt: Date,
    refundedAt: Date,
    refundAmount: Number
  },
  access: {
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date
    },
    isLifetime: {
      type: Boolean,
      default: false
    },
    isExpired: {
      type: Boolean,
      default: false
    }
  },
  progress: {
    completedLessons: [{
      lesson: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
      },
      completedAt: {
        type: Date,
        default: Date.now
      },
      watchTime: Number, // in seconds
      isCompleted: {
        type: Boolean,
        default: true
      }
    }],
    currentModule: {
      type: Number,
      default: 0
    },
    currentLesson: {
      type: Number,
      default: 0
    },
    overallProgress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    lastAccessed: {
      type: Date,
      default: Date.now
    },
    totalWatchTime: {
      type: Number,
      default: 0
    }
  },
  certificates: [{
    type: {
      type: String,
      enum: ['completion', 'achievement', 'participation'],
      default: 'completion'
    },
    name: String,
    description: String,
    issuedAt: {
      type: Date,
      default: Date.now
    },
    certificateUrl: String,
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  notes: [{
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    content: {
      type: String,
      maxlength: [1000, 'Note content cannot exceed 1000 characters']
    },
    timestamp: Number, // video timestamp in seconds
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  bookmarks: [{
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    timestamp: Number, // video timestamp in seconds
    title: String,
    description: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  quizAttempts: [{
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    totalQuestions: Number,
    correctAnswers: Number,
    timeTaken: Number, // in seconds
    attemptedAt: {
      type: Date,
      default: Date.now
    },
    isPassed: {
      type: Boolean,
      default: false
    }
  }],
  assignments: [{
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    submission: {
      content: String,
      attachments: [{
        name: String,
        url: String,
        size: Number,
        type: String
      }],
      submittedAt: {
        type: Date,
        default: Date.now
      }
    },
    grade: {
      score: Number,
      feedback: String,
      gradedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      gradedAt: Date
    },
    status: {
      type: String,
      enum: ['pending', 'submitted', 'graded', 'late'],
      default: 'pending'
    }
  }],
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [500, 'Feedback comment cannot exceed 500 characters']
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  notifications: {
    email: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: false
    }
  },
  metadata: {
    enrollmentSource: {
      type: String,
      enum: ['direct', 'coupon', 'referral', 'promotion', 'bundle'],
      default: 'direct'
    },
    referrer: String,
    campaign: String,
    utmSource: String,
    utmMedium: String,
    utmCampaign: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for enrollment duration
enrollmentSchema.virtual('enrollmentDuration').get(function() {
  if (this.access.isLifetime) return 'Lifetime';
  if (!this.access.endDate) return 'Ongoing';
  
  const now = new Date();
  const end = new Date(this.access.endDate);
  const diffTime = end - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) return 'Expired';
  if (diffDays === 0) return 'Expires today';
  if (diffDays === 1) return 'Expires tomorrow';
  return `${diffDays} days remaining`;
});

// Virtual for completion status
enrollmentSchema.virtual('isCompleted').get(function() {
  return this.status === 'completed' || this.progress.overallProgress >= 100;
});

// Virtual for can access
enrollmentSchema.virtual('canAccess').get(function() {
  if (this.status !== 'active') return false;
  if (this.access.isLifetime) return true;
  if (!this.access.endDate) return true;
  
  const now = new Date();
  const end = new Date(this.access.endDate);
  return now <= end;
});

// Indexes for performance
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ user: 1, status: 1 });
enrollmentSchema.index({ course: 1, status: 1 });
enrollmentSchema.index({ 'payment.status': 1, status: 1 });
enrollmentSchema.index({ 'access.endDate': 1, status: 1 });

// Pre-save middleware to check expiration
enrollmentSchema.pre('save', function(next) {
  if (this.access.endDate && !this.access.isLifetime) {
    const now = new Date();
    const end = new Date(this.access.endDate);
    this.access.isExpired = now > end;
    
    if (this.access.isExpired && this.status === 'active') {
      this.status = 'expired';
    }
  }
  next();
});

// Method to update progress
enrollmentSchema.methods.updateProgress = function(lessonId, watchTime = 0) {
  const existingLesson = this.progress.completedLessons.find(
    lesson => lesson.lesson.toString() === lessonId.toString()
  );
  
  if (existingLesson) {
    existingLesson.watchTime += watchTime;
    existingLesson.lastAccessed = new Date();
  } else {
    this.progress.completedLessons.push({
      lesson: lessonId,
      watchTime,
      completedAt: new Date()
    });
  }
  
  // Calculate overall progress
  this.calculateOverallProgress();
  
  // Update last accessed
  this.progress.lastAccessed = new Date();
  
  return this.save();
};

// Method to calculate overall progress
enrollmentSchema.methods.calculateOverallProgress = function() {
  // This would need to be implemented based on course structure
  // For now, we'll use a simple calculation
  const totalLessons = this.progress.completedLessons.length;
  // You would need to get total lessons from course
  // this.progress.overallProgress = (totalLessons / totalCourseLessons) * 100;
};

// Method to add certificate
enrollmentSchema.methods.addCertificate = function(certificate) {
  this.certificates.push(certificate);
  return this.save();
};

// Method to add note
enrollmentSchema.methods.addNote = function(note) {
  this.notes.push(note);
  return this.save();
};

// Method to add bookmark
enrollmentSchema.methods.addBookmark = function(bookmark) {
  this.bookmarks.push(bookmark);
  return this.save();
};

// Method to submit quiz attempt
enrollmentSchema.methods.submitQuiz = function(quizAttempt) {
  this.quizAttempts.push(quizAttempt);
  return this.save();
};

// Method to submit assignment
enrollmentSchema.methods.submitAssignment = function(assignmentSubmission) {
  const existingAssignment = this.assignments.find(
    assignment => assignment.assignment.toString() === assignmentSubmission.assignment.toString()
  );
  
  if (existingAssignment) {
    existingAssignment.submission = assignmentSubmission.submission;
    existingAssignment.status = 'submitted';
  } else {
    this.assignments.push({
      assignment: assignmentSubmission.assignment,
      submission: assignmentSubmission.submission,
      status: 'submitted'
    });
  }
  
  return this.save();
};

export default mongoose.model('Enrollment', enrollmentSchema);
