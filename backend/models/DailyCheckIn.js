import mongoose from 'mongoose';

const dailyCheckInSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  date: {
    type: Date,
    required: [true, 'Check-in date is required'],
    default: Date.now
  },
  activities: [{
    type: {
      type: String,
      enum: ['course_watch', 'quiz_completion', 'assignment_submission', 'discussion_participation', 'note_taking', 'bookmark_creation'],
      required: true
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    lesson: {
      type: mongoose.Schema.Types.ObjectId
    },
    duration: Number, // in minutes
    points: {
      type: Number,
      default: 0
    },
    metadata: mongoose.Schema.Types.Mixed
  }],
  totalPoints: {
    type: Number,
    default: 0
  },
  totalDuration: {
    type: Number,
    default: 0 // in minutes
  },
  streak: {
    current: {
      type: Number,
      default: 0
    },
    longest: {
      type: Number,
      default: 0
    }
  },
  mood: {
    type: String,
    enum: ['excellent', 'good', 'neutral', 'challenging', 'difficult'],
    default: 'neutral'
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  goals: {
    daily: {
      type: Number,
      default: 30 // minutes
    },
    weekly: {
      type: Number,
      default: 210 // minutes (30 * 7)
    },
    monthly: {
      type: Number,
      default: 900 // minutes (30 * 30)
    }
  },
  achievements: [{
    type: {
      type: String,
      enum: ['daily_goal', 'streak_milestone', 'perfect_week', 'consistency', 'breakthrough']
    },
    name: String,
    description: String,
    icon: String,
    earnedAt: {
      type: Date,
      default: Date.now
    }
  }],
  challenges: [{
    type: {
      type: String,
      enum: ['daily_streak', 'weekly_goal', 'monthly_target', 'course_completion', 'skill_mastery']
    },
    name: String,
    description: String,
    target: Number,
    current: Number,
    isCompleted: {
      type: Boolean,
      default: false
    },
    reward: {
      points: Number,
      badge: String
    }
  }],
  social: {
    shared: {
      type: Boolean,
      default: false
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    comments: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      content: {
        type: String,
        maxlength: [200, 'Comment cannot exceed 200 characters']
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  analytics: {
    focusTime: Number, // in minutes
    breaks: Number,
    productivity: {
      type: Number,
      min: 0,
      max: 100
    },
    energy: {
      type: Number,
      min: 1,
      max: 10
    }
  },
  reminders: {
    enabled: {
      type: Boolean,
      default: true
    },
    time: {
      type: String,
      default: '09:00'
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekdays', 'custom'],
      default: 'daily'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for check-in status
dailyCheckInSchema.virtual('isCompleted').get(function() {
  return this.activities.length > 0;
});

// Virtual for goal completion percentage
dailyCheckInSchema.virtual('dailyGoalCompletion').get(function() {
  if (this.goals.daily === 0) return 100;
  return Math.min((this.totalDuration / this.goals.daily) * 100, 100);
});

// Virtual for weekly progress
dailyCheckInSchema.virtual('weeklyProgress').get(function() {
  // This would need to be calculated from the last 7 days
  return 0;
});

// Virtual for monthly progress
dailyCheckInSchema.virtual('monthlyProgress').get(function() {
  // This would need to be calculated from the last 30 days
  return 0;
});

// Indexes for performance
dailyCheckInSchema.index({ user: 1, date: 1 }, { unique: true });
dailyCheckInSchema.index({ user: 1, 'streak.current': -1 });
dailyCheckInSchema.index({ date: 1, totalPoints: -1 });

// Pre-save middleware to calculate totals
dailyCheckInSchema.pre('save', function(next) {
  // Calculate total points
  this.totalPoints = this.activities.reduce((total, activity) => total + (activity.points || 0), 0);
  
  // Calculate total duration
  this.totalDuration = this.activities.reduce((total, activity) => total + (activity.duration || 0), 0);
  
  next();
});

// Method to add activity
dailyCheckInSchema.methods.addActivity = function(activity) {
  this.activities.push(activity);
  return this.save();
};

// Method to update streak
dailyCheckInSchema.methods.updateStreak = function() {
  // This would need to be implemented with streak calculation logic
  // For now, we'll just update the current streak
  if (this.activities.length > 0) {
    this.streak.current += 1;
    if (this.streak.current > this.streak.longest) {
      this.streak.longest = this.streak.current;
    }
  }
  
  return this.save();
};

// Method to add achievement
dailyCheckInSchema.methods.addAchievement = function(achievement) {
  if (!this.achievements.some(a => a.type === achievement.type)) {
    this.achievements.push(achievement);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to complete challenge
dailyCheckInSchema.methods.completeChallenge = function(challengeType) {
  const challenge = this.challenges.find(c => c.type === challengeType);
  if (challenge && !challenge.isCompleted) {
    challenge.isCompleted = true;
    challenge.current = challenge.target;
    
    // Add reward points
    if (challenge.reward && challenge.reward.points) {
      this.totalPoints += challenge.reward.points;
    }
    
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to share check-in
dailyCheckInSchema.methods.share = function() {
  this.social.shared = true;
  return this.save();
};

// Method to add like
dailyCheckInSchema.methods.addLike = function(userId) {
  if (!this.social.likes.includes(userId)) {
    this.social.likes.push(userId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove like
dailyCheckInSchema.methods.removeLike = function(userId) {
  this.social.likes = this.social.likes.filter(id => id.toString() !== userId.toString());
  return this.save();
};

// Method to add comment
dailyCheckInSchema.methods.addComment = function(comment) {
  this.social.comments.push(comment);
  return this.save();
};

// Static method to get user streak
dailyCheckInSchema.statics.getUserStreak = async function(userId) {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const checkIns = await this.find({
    user: userId,
    date: { $gte: startOfDay }
  }).sort({ date: -1 });
  
  if (checkIns.length === 0) return 0;
  
  let streak = 0;
  let currentDate = startOfDay;
  
  for (let i = 0; i < 365; i++) { // Check up to 1 year
    const checkIn = checkIns.find(ci => 
      ci.date.getFullYear() === currentDate.getFullYear() &&
      ci.date.getMonth() === currentDate.getMonth() &&
      ci.date.getDate() === currentDate.getDate()
    );
    
    if (checkIn && checkIn.activities.length > 0) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
};

// Static method to get leaderboard
dailyCheckInSchema.statics.getLeaderboard = async function(date, limit = 10) {
  const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);
  
  return await this.aggregate([
    {
      $match: {
        date: { $gte: startOfDay, $lt: endOfDay },
        'activities.0': { $exists: true }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'userInfo'
      }
    },
    {
      $unwind: '$userInfo'
    },
    {
      $project: {
        user: '$user',
        firstName: '$userInfo.firstName',
        lastName: '$userInfo.lastName',
        profilePicture: '$userInfo.profilePicture',
        totalPoints: '$totalPoints',
        totalDuration: '$totalDuration',
        streak: '$streak.current'
      }
    },
    {
      $sort: { totalPoints: -1, totalDuration: -1 }
    },
    {
      $limit: limit
    }
  ]);
};

export default mongoose.model('DailyCheckIn', dailyCheckInSchema);
