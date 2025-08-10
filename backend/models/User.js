import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false
  },
  role: {
    type: String,
    enum: ['student', 'instructor', 'admin'],
    default: 'student'
  },
  profilePicture: {
    type: String,
    default: null
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  phone: {
    type: String,
    match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
  },
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer-not-to-say']
  },
  location: {
    country: String,
    state: String,
    city: String
  },
  preferences: {
    language: {
      type: String,
      default: 'en'
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }
    },
    privacy: {
      profileVisibility: { type: String, enum: ['public', 'private', 'friends'], default: 'public' },
      showProgress: { type: Boolean, default: true },
      showAchievements: { type: Boolean, default: true }
    }
  },
  learningStats: {
    totalCoursesEnrolled: { type: Number, default: 0 },
    totalCoursesCompleted: { type: Number, default: 0 },
    totalHoursLearned: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    totalPoints: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    experience: { type: Number, default: 0 }
  },
  achievements: [{
    type: {
      type: String,
      enum: ['course_completion', 'streak', 'quiz_perfect', 'first_course', 'social_learner']
    },
    name: String,
    description: String,
    icon: String,
    earnedAt: { type: Date, default: Date.now }
  }],
  badges: [{
    type: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert', 'master']
    },
    name: String,
    description: String,
    icon: String,
    earnedAt: { type: Date, default: Date.now }
  }],
  social: {
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  lastLogin: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  blockReason: String,
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free'
    },
    startDate: Date,
    endDate: Date,
    autoRenew: { type: Boolean, default: false }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for profile completion percentage
userSchema.virtual('profileCompletion').get(function() {
  const fields = ['firstName', 'lastName', 'email', 'profilePicture', 'bio', 'phone', 'dateOfBirth', 'gender', 'location'];
  const completedFields = fields.filter(field => this[field] && this[field] !== '');
  return Math.round((completedFields.length / fields.length) * 100);
});

// Index for search functionality
userSchema.index({ firstName: 'text', lastName: 'text', email: 'text', bio: 'text' });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to update learning stats
userSchema.methods.updateLearningStats = function(stats) {
  Object.assign(this.learningStats, stats);
  return this.save();
};

// Method to add achievement
userSchema.methods.addAchievement = function(achievement) {
  if (!this.achievements.some(a => a.type === achievement.type)) {
    this.achievements.push(achievement);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to add badge
userSchema.methods.addBadge = function(badge) {
  if (!this.badges.some(b => b.type === badge.type)) {
    this.badges.push(badge);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to update streak
userSchema.methods.updateStreak = function() {
  const today = new Date();
  const lastCheckIn = this.lastCheckIn || new Date(0);
  const daysDiff = Math.floor((today - lastCheckIn) / (1000 * 60 * 60 * 24));
  
  if (daysDiff === 1) {
    this.learningStats.currentStreak += 1;
    if (this.learningStats.currentStreak > this.learningStats.longestStreak) {
      this.learningStats.longestStreak = this.learningStats.currentStreak;
    }
  } else if (daysDiff > 1) {
    this.learningStats.currentStreak = 1;
  }
  
  this.lastCheckIn = today;
  return this.save();
};

export default mongoose.model('User', userSchema);
