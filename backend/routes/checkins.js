const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRequest, asyncHandler } = require('../middleware/errorHandler');
const DailyCheckIn = require('../models/DailyCheckIn');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');

// Validation schemas
const checkInValidation = [
  body('activity').trim().isLength({ min: 1, max: 500 }).withMessage('Activity description must be between 1 and 500 characters'),
  body('timeSpent').optional().isInt({ min: 1, max: 1440 }).withMessage('Time spent must be between 1 and 1440 minutes'),
  body('mood').optional().isIn(['excellent', 'good', 'neutral', 'bad', 'terrible']).withMessage('Valid mood is required'),
  body('goals').optional().isArray().withMessage('Goals must be an array'),
  body('goals.*').optional().isString().withMessage('Each goal must be a string')
];

const goalValidation = [
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Goal title must be between 1 and 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Goal description must be less than 500 characters'),
  body('targetDate').optional().isISO8601().withMessage('Target date must be a valid date'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Valid priority is required')
];

// Daily check-in
router.post('/',
  authenticateToken,
  checkInValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { activity, timeSpent, mood, goals } = req.body;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check if user already checked in today
    const existingCheckIn = await DailyCheckIn.findOne({
      user: req.user.id,
      date: today
    });

    if (existingCheckIn) {
      return res.status(400).json({
        success: false,
        message: 'You have already checked in today'
      });
    }

    // Calculate points based on activity
    let points = 10; // Base points for checking in
    
    if (timeSpent) {
      // Bonus points for time spent learning
      points += Math.floor(timeSpent / 30) * 5; // 5 points per 30 minutes
    }
    
    if (mood === 'excellent') points += 5;
    else if (mood === 'good') points += 3;
    else if (mood === 'bad') points += 1;
    
    if (goals && goals.length > 0) {
      points += goals.length * 2; // 2 points per goal set
    }

    // Create daily check-in
    const checkIn = new DailyCheckIn({
      user: req.user.id,
      date: today,
      activity,
      timeSpent: timeSpent || 0,
      mood,
      goals: goals || [],
      points,
      completed: true
    });

    await checkIn.save();

    // Update user stats
    const user = await User.findById(req.user.id);
    user.totalPoints += points;
    user.lastCheckIn = today;
    
    // Calculate streak
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const yesterdayCheckIn = await DailyCheckIn.findOne({
      user: req.user.id,
      date: yesterday
    });

    if (yesterdayCheckIn) {
      user.currentStreak += 1;
      if (user.currentStreak > user.longestStreak) {
        user.longestStreak = user.currentStreak;
      }
    } else {
      user.currentStreak = 1;
    }

    // Check for streak milestones
    const streakMilestones = [7, 30, 100, 365];
    if (streakMilestones.includes(user.currentStreak)) {
      const milestonePoints = user.currentStreak * 10;
      user.totalPoints += milestonePoints;
      
      // Add milestone achievement
      if (!user.achievements.includes(`streak_${user.currentStreak}`)) {
        user.achievements.push(`streak_${user.currentStreak}`);
      }
    }

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Daily check-in completed successfully',
      data: {
        checkInId: checkIn._id,
        points: checkIn.points,
        totalPoints: user.totalPoints,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        date: checkIn.date
      }
    });
  })
);

// Get user's check-in history
router.get('/my-history',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 30, month, year } = req.query;
    
    const filter = { user: req.user.id };
    
    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0);
      filter.date = { $gte: startDate, $lte: endDate };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const checkIns = await DailyCheckIn.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await DailyCheckIn.countDocuments(filter);

    // Get streak information
    const user = await User.findById(req.user.id);
    
    // Get monthly summary
    const currentMonth = new Date();
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    
    const monthlyCheckIns = await DailyCheckIn.find({
      user: req.user.id,
      date: { $gte: monthStart, $lte: monthEnd }
    });

    const monthlyStats = {
      totalCheckIns: monthlyCheckIns.length,
      totalPoints: monthlyCheckIns.reduce((sum, ci) => sum + ci.points, 0),
      totalTimeSpent: monthlyCheckIns.reduce((sum, ci) => sum + ci.timeSpent, 0),
      averageMood: monthlyCheckIns.length > 0 ? 
        monthlyCheckIns.reduce((sum, ci) => sum + (ci.mood ? 1 : 0), 0) / monthlyCheckIns.length : 0
    };

    res.json({
      success: true,
      data: {
        checkIns,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        userStats: {
          totalPoints: user.totalPoints,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          lastCheckIn: user.lastCheckIn
        },
        monthlyStats
      }
    });
  })
);

// Get check-in calendar view
router.get('/calendar/:year/:month',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { year, month } = req.params;
    
    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 0);
    
    const checkIns = await DailyCheckIn.find({
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    });

    // Create calendar data
    const calendar = [];
    const daysInMonth = endDate.getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(parseInt(year), parseInt(month) - 1, day);
      const checkIn = checkIns.find(ci => 
        ci.date.getDate() === day && 
        ci.date.getMonth() === parseInt(month) - 1 && 
        ci.date.getFullYear() === parseInt(year)
      );
      
      calendar.push({
        day,
        date: date.toISOString().split('T')[0],
        checkedIn: !!checkIn,
        points: checkIn ? checkIn.points : 0,
        mood: checkIn ? checkIn.mood : null,
        timeSpent: checkIn ? checkIn.timeSpent : 0
      });
    }

    res.json({
      success: true,
      data: {
        year: parseInt(year),
        month: parseInt(month),
        calendar,
        totalCheckIns: checkIns.length,
        totalPoints: checkIns.reduce((sum, ci) => sum + ci.points, 0)
      }
    });
  })
);

// Get user's current streak and achievements
router.get('/streak-info',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    
    // Get recent check-ins for streak calculation
    const recentCheckIns = await DailyCheckIn.find({
      user: req.user.id
    }).sort({ date: -1 }).limit(30);

    // Calculate current streak
    let currentStreak = 0;
    let lastCheckInDate = null;
    
    if (recentCheckIns.length > 0) {
      lastCheckInDate = recentCheckIns[0].date;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      let checkDate = new Date(lastCheckInDate);
      checkDate.setHours(0, 0, 0, 0);
      
      while (checkDate <= today) {
        const checkIn = recentCheckIns.find(ci => {
          const ciDate = new Date(ci.date);
          ciDate.setHours(0, 0, 0, 0);
          return ciDate.getTime() === checkDate.getTime();
        });
        
        if (checkIn) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() + 1);
        } else {
          break;
        }
      }
    }

    // Get upcoming milestones
    const streakMilestones = [7, 30, 100, 365];
    const nextMilestone = streakMilestones.find(milestone => milestone > currentStreak);
    const progressToNextMilestone = nextMilestone ? (currentStreak / nextMilestone) * 100 : 100;

    // Get achievements
    const achievements = user.achievements || [];
    const totalAchievements = 20; // Total possible achievements
    const achievementProgress = (achievements.length / totalAchievements) * 100;

    res.json({
      success: true,
      data: {
        currentStreak,
        longestStreak: user.longestStreak,
        totalPoints: user.totalPoints,
        lastCheckIn: lastCheckInDate,
        nextMilestone,
        progressToNextMilestone: Math.round(progressToNextMilestone),
        achievements,
        achievementProgress: Math.round(achievementProgress),
        totalAchievements
      }
    });
  })
);

// Add or update daily goals
router.post('/goals',
  authenticateToken,
  goalValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { title, description, targetDate, priority } = req.body;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get today's check-in or create one
    let checkIn = await DailyCheckIn.findOne({
      user: req.user.id,
      date: today
    });

    if (!checkIn) {
      checkIn = new DailyCheckIn({
        user: req.user.id,
        date: today,
        activity: 'Goal setting',
        points: 5,
        completed: false
      });
    }

    // Add goal
    const goal = {
      title,
      description,
      targetDate: targetDate ? new Date(targetDate) : null,
      priority: priority || 'medium',
      createdAt: new Date(),
      completed: false
    };

    checkIn.goals.push(goal);
    checkIn.points += 2; // Bonus points for setting goals
    await checkIn.save();

    // Update user points
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { totalPoints: 2 }
    });

    res.status(201).json({
      success: true,
      message: 'Goal added successfully',
      data: {
        goalId: goal._id,
        checkInId: checkIn._id,
        points: checkIn.points
      }
    });
  })
);

// Mark goal as completed
router.patch('/goals/:goalId/complete',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { goalId } = req.params;
    
    const checkIn = await DailyCheckIn.findOne({
      user: req.user.id,
      'goals._id': goalId
    });

    if (!checkIn) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    const goal = checkIn.goals.id(goalId);
    if (goal.completed) {
      return res.status(400).json({
        success: false,
        message: 'Goal already completed'
      });
    }

    goal.completed = true;
    goal.completedAt = new Date();
    
    // Bonus points for completing goal
    const bonusPoints = goal.priority === 'high' ? 10 : goal.priority === 'medium' ? 7 : 5;
    checkIn.points += bonusPoints;
    
    await checkIn.save();

    // Update user points
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { totalPoints: bonusPoints }
    });

    res.json({
      success: true,
      message: 'Goal marked as completed',
      data: {
        goalId: goal._id,
        bonusPoints,
        totalPoints: checkIn.points
      }
    });
  })
);

// Get leaderboard
router.get('/leaderboard',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { type = 'points', period = 'month', page = 1, limit = 20 } = req.query;
    
    let filter = {};
    let sortField = '';
    
    switch (type) {
      case 'streak':
        sortField = 'currentStreak';
        break;
      case 'points':
        sortField = 'totalPoints';
        break;
      case 'checkins':
        sortField = 'totalCheckIns';
        break;
      default:
        sortField = 'totalPoints';
    }

    // Apply period filter
    if (period === 'month') {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      
      filter.lastCheckIn = { $gte: monthStart };
    } else if (period === 'week') {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);
      
      filter.lastCheckIn = { $gte: weekStart };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const users = await User.find(filter)
      .select('firstName lastName avatar totalPoints currentStreak longestStreak totalCheckIns lastCheckIn')
      .sort({ [sortField]: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    // Add user's position
    const userPosition = await User.countDocuments({
      [sortField]: { $gt: req.user[sortField] }
    });

    res.json({
      success: true,
      data: {
        leaderboard: users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        userPosition: userPosition + 1,
        type,
        period
      }
    });
  })
);

// Get user's achievements
router.get('/achievements',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    
    // Define all possible achievements
    const allAchievements = [
      {
        id: 'first_checkin',
        title: 'First Steps',
        description: 'Complete your first daily check-in',
        icon: '🎯',
        unlocked: user.achievements.includes('first_checkin')
      },
      {
        id: 'streak_7',
        title: 'Week Warrior',
        description: 'Maintain a 7-day streak',
        icon: '🔥',
        unlocked: user.achievements.includes('streak_7')
      },
      {
        id: 'streak_30',
        title: 'Monthly Master',
        description: 'Maintain a 30-day streak',
        icon: '⭐',
        unlocked: user.achievements.includes('streak_30')
      },
      {
        id: 'streak_100',
        title: 'Century Club',
        description: 'Maintain a 100-day streak',
        icon: '🏆',
        unlocked: user.achievements.includes('streak_100')
      },
      {
        id: 'streak_365',
        title: 'Year Champion',
        description: 'Maintain a 365-day streak',
        icon: '👑',
        unlocked: user.achievements.includes('streak_365')
      },
      {
        id: 'points_100',
        title: 'Point Collector',
        description: 'Earn 100 total points',
        icon: '💰',
        unlocked: user.totalPoints >= 100
      },
      {
        id: 'points_500',
        title: 'Point Master',
        description: 'Earn 500 total points',
        icon: '💎',
        unlocked: user.totalPoints >= 500
      },
      {
        id: 'points_1000',
        title: 'Point Legend',
        description: 'Earn 1000 total points',
        icon: '🌟',
        unlocked: user.totalPoints >= 1000
      },
      {
        id: 'goals_setter',
        title: 'Goal Setter',
        description: 'Set your first daily goal',
        icon: '🎯',
        unlocked: user.achievements.includes('goals_setter')
      },
      {
        id: 'goal_completer',
        title: 'Goal Achiever',
        description: 'Complete your first goal',
        icon: '✅',
        unlocked: user.achievements.includes('goal_completer')
      }
    ];

    const unlockedCount = allAchievements.filter(a => a.unlocked).length;
    const totalCount = allAchievements.length;
    const progress = (unlockedCount / totalCount) * 100;

    res.json({
      success: true,
      data: {
        achievements: allAchievements,
        unlockedCount,
        totalCount,
        progress: Math.round(progress)
      }
    });
  })
);

// Get check-in statistics
router.get('/stats',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { period = 'month' } = req.query;
    
    let startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 1);
    }

    const checkIns = await DailyCheckIn.find({
      user: req.user.id,
      date: { $gte: startDate }
    });

    // Calculate statistics
    const totalCheckIns = checkIns.length;
    const totalPoints = checkIns.reduce((sum, ci) => sum + ci.points, 0);
    const totalTimeSpent = checkIns.reduce((sum, ci) => sum + ci.timeSpent, 0);
    const averagePointsPerDay = totalCheckIns > 0 ? totalPoints / totalCheckIns : 0;
    const averageTimePerDay = totalCheckIns > 0 ? totalTimeSpent / totalCheckIns : 0;

    // Mood distribution
    const moodCounts = {};
    checkIns.forEach(ci => {
      if (ci.mood) {
        moodCounts[ci.mood] = (moodCounts[ci.mood] || 0) + 1;
      }
    });

    // Goals statistics
    const totalGoals = checkIns.reduce((sum, ci) => sum + ci.goals.length, 0);
    const completedGoals = checkIns.reduce((sum, ci) => 
      sum + ci.goals.filter(g => g.completed).length, 0
    );
    const goalCompletionRate = totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0;

    const stats = {
      period,
      totalCheckIns,
      totalPoints,
      totalTimeSpent,
      averagePointsPerDay: Math.round(averagePointsPerDay * 100) / 100,
      averageTimePerDay: Math.round(averageTimePerDay),
      moodDistribution: moodCounts,
      goals: {
        total: totalGoals,
        completed: completedGoals,
        completionRate: Math.round(goalCompletionRate)
      }
    };

    res.json({
      success: true,
      data: stats
    });
  })
);

// Get check-in insights and recommendations
router.get('/insights',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    
    // Get recent check-ins
    const recentCheckIns = await DailyCheckIn.find({
      user: req.user.id
    }).sort({ date: -1 }).limit(14); // Last 2 weeks

    const insights = [];
    
    // Streak insights
    if (user.currentStreak > 0) {
      insights.push({
        type: 'positive',
        title: 'Great Streak!',
        message: `You're on a ${user.currentStreak}-day streak. Keep it up!`,
        icon: '🔥'
      });
    }

    if (user.currentStreak === 0 && user.lastCheckIn) {
      const daysSinceLastCheckIn = Math.floor((new Date() - user.lastCheckIn) / (1000 * 60 * 60 * 24));
      if (daysSinceLastCheckIn > 1) {
        insights.push({
          type: 'reminder',
          title: 'Break Time',
          message: `It's been ${daysSinceLastCheckIn} days since your last check-in. Time to get back on track!`,
          icon: '⏰'
        });
      }
    }

    // Points insights
    if (user.totalPoints >= 100 && user.totalPoints < 500) {
      insights.push({
        type: 'milestone',
        title: 'Points Milestone',
        message: 'You\'re close to 500 points! Keep checking in daily to reach this milestone.',
        icon: '🎯'
      });
    }

    // Goal insights
    const todayCheckIn = recentCheckIns.find(ci => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const ciDate = new Date(ci.date);
      ciDate.setHours(0, 0, 0, 0);
      return ciDate.getTime() === today.getTime();
    });

    if (!todayCheckIn || todayCheckIn.goals.length === 0) {
      insights.push({
        type: 'suggestion',
        title: 'Set Daily Goals',
        message: 'Setting daily goals can help you stay focused and earn bonus points!',
        icon: '🎯'
      });
    }

    // Time spent insights
    const averageTimeSpent = recentCheckIns.length > 0 ? 
      recentCheckIns.reduce((sum, ci) => sum + ci.timeSpent, 0) / recentCheckIns.length : 0;
    
    if (averageTimeSpent < 30) {
      insights.push({
        type: 'suggestion',
        title: 'Increase Learning Time',
        message: 'Try to spend at least 30 minutes learning each day to maximize your progress.',
        icon: '📚'
      });
    }

    res.json({
      success: true,
      data: {
        insights,
        totalInsights: insights.length
      }
    });
  })
);

module.exports = router;
