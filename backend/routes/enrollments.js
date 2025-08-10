const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRequest, asyncHandler } = require('../middleware/errorHandler');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');
const Payment = require('../models/Payment');

// Validation schemas
const enrollmentValidation = [
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('paymentMethod').isIn(['stripe', 'razorpay', 'paypal']).withMessage('Valid payment method is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number')
];

const progressValidation = [
  body('lessonId').isMongoId().withMessage('Valid lesson ID is required'),
  body('completed').isBoolean().withMessage('Completed status must be a boolean'),
  body('timeSpent').optional().isInt({ min: 0 }).withMessage('Time spent must be a positive integer')
];

const noteValidation = [
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Note content must be between 1 and 1000 characters'),
  body('timestamp').optional().isInt({ min: 0 }).withMessage('Timestamp must be a positive integer')
];

// Get user enrollments
router.get('/my-enrollments',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { user: req.user.id };
    if (status) filter.status = status;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const enrollments = await Enrollment.find(filter)
      .populate({
        path: 'course',
        select: 'title description thumbnail category level duration instructor rating',
        populate: { path: 'instructor', select: 'firstName lastName avatar' }
      })
      .populate('payment', 'amount currency status')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Enrollment.countDocuments(filter);

    res.json({
      success: true,
      data: {
        enrollments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  })
);

// Get enrollment by ID
router.get('/:enrollmentId',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    
    const enrollment = await Enrollment.findById(enrollmentId)
      .populate({
        path: 'course',
        populate: { path: 'instructor', select: 'firstName lastName avatar bio' }
      })
      .populate('payment', 'amount currency status gateway');

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: enrollment
    });
  })
);

// Create enrollment (after successful payment)
router.post('/',
  authenticateToken,
  enrollmentValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { courseId, paymentMethod, amount, paymentId } = req.body;
    
    // Check if course exists and is published
    const course = await Course.findById(courseId);
    if (!course || !course.isPublished) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or not available'
      });
    }

    // Check if user is already enrolled
    const existingEnrollment = await Enrollment.findOne({
      user: req.user.id,
      course: courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'You are already enrolled in this course'
      });
    }

    // Verify payment exists and is successful
    if (paymentId) {
      const payment = await Payment.findById(paymentId);
      if (!payment || payment.status !== 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Payment verification failed'
        });
      }
    }

    // Create enrollment
    const enrollment = new Enrollment({
      user: req.user.id,
      course: courseId,
      payment: paymentId,
      status: 'active',
      enrolledAt: new Date(),
      accessExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year access
      paymentMethod,
      amount
    });

    await enrollment.save();

    // Update course enrollment count
    await Course.findByIdAndUpdate(courseId, {
      $inc: { enrollmentCount: 1 }
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 
        totalEnrollments: 1,
        coursesEnrolled: 1
      }
    });

    res.status(201).json({
      success: true,
      message: 'Enrollment successful',
      data: enrollment
    });
  })
);

// Update enrollment status (admin/instructor only)
router.patch('/:enrollmentId/status',
  authenticateToken,
  requireRole(['admin', 'instructor']),
  asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    const { status, reason } = req.body;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if instructor is modifying their own course
    if (req.user.role === 'instructor') {
      const course = await Course.findById(enrollment.course);
      if (course.instructor.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only modify enrollments for your own courses'
        });
      }
    }

    enrollment.status = status;
    if (reason) enrollment.statusReason = reason;
    enrollment.updatedAt = new Date();

    await enrollment.save();

    res.json({
      success: true,
      message: 'Enrollment status updated successfully',
      data: enrollment
    });
  })
);

// Mark lesson as completed/incomplete
router.post('/:enrollmentId/progress',
  authenticateToken,
  progressValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    const { lessonId, completed, timeSpent } = req.body;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if enrollment is active
    if (enrollment.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Enrollment is not active'
      });
    }

    // Update lesson progress
    if (completed) {
      if (!enrollment.completedLessons.includes(lessonId)) {
        enrollment.completedLessons.push(lessonId);
      }
    } else {
      enrollment.completedLessons = enrollment.completedLessons.filter(
        id => id.toString() !== lessonId
      );
    }

    // Update time spent
    if (timeSpent) {
      enrollment.lessonTimeSpent.set(lessonId, timeSpent);
    }

    // Recalculate overall progress
    const course = await Course.findById(enrollment.course);
    if (course) {
      const totalLessons = course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
      enrollment.progress = totalLessons > 0 ? enrollment.completedLessons.length / totalLessons : 0;
      
      // Check if course is completed
      if (enrollment.progress >= 1 && enrollment.status === 'active') {
        enrollment.status = 'completed';
        enrollment.completedAt = new Date();
        
        // Generate certificate
        enrollment.certificate = {
          issuedAt: new Date(),
          certificateId: `CERT-${Date.now()}-${enrollment._id.toString().slice(-6)}`
        };
      }
    }

    enrollment.lastActivityAt = new Date();
    await enrollment.save();

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: {
        progress: enrollment.progress,
        completedLessons: enrollment.completedLessons.length,
        status: enrollment.status
      }
    });
  })
);

// Get lesson progress
router.get('/:enrollmentId/lesson/:lessonId',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { enrollmentId, lessonId } = req.params;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const isCompleted = enrollment.completedLessons.includes(lessonId);
    const timeSpent = enrollment.lessonTimeSpent.get(lessonId) || 0;

    res.json({
      success: true,
      data: {
        lessonId,
        isCompleted,
        timeSpent,
        lastAccessed: enrollment.lastActivityAt
      }
    });
  })
);

// Add note to lesson
router.post('/:enrollmentId/lesson/:lessonId/notes',
  authenticateToken,
  noteValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { enrollmentId, lessonId } = req.params;
    const { content, timestamp } = req.body;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const note = {
      content,
      timestamp: timestamp || 0,
      createdAt: new Date()
    };

    if (!enrollment.lessonNotes.has(lessonId)) {
      enrollment.lessonNotes.set(lessonId, []);
    }
    enrollment.lessonNotes.get(lessonId).push(note);

    await enrollment.save();

    res.status(201).json({
      success: true,
      message: 'Note added successfully',
      data: note
    });
  })
);

// Get lesson notes
router.get('/:enrollmentId/lesson/:lessonId/notes',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { enrollmentId, lessonId } = req.params;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const notes = enrollment.lessonNotes.get(lessonId) || [];

    res.json({
      success: true,
      data: notes
    });
  })
);

// Bookmark lesson
router.post('/:enrollmentId/lesson/:lessonId/bookmark',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { enrollmentId, lessonId } = req.params;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const isBookmarked = enrollment.bookmarkedLessons.includes(lessonId);
    
    if (isBookmarked) {
      enrollment.bookmarkedLessons = enrollment.bookmarkedLessons.filter(
        id => id.toString() !== lessonId
      );
    } else {
      enrollment.bookmarkedLessons.push(lessonId);
    }

    await enrollment.save();

    res.json({
      success: true,
      message: `Lesson ${isBookmarked ? 'unbookmarked' : 'bookmarked'} successfully`,
      data: {
        lessonId,
        isBookmarked: !isBookmarked
      }
    });
  })
);

// Get bookmarked lessons
router.get('/:enrollmentId/bookmarks',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    
    const enrollment = await Enrollment.findById(enrollmentId)
      .populate({
        path: 'course',
        select: 'title modules',
        populate: {
          path: 'modules',
          select: 'title lessons',
          populate: {
            path: 'lessons',
            select: 'title type duration'
          }
        }
      });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const bookmarkedLessons = [];
    
    enrollment.course.modules.forEach(module => {
      module.lessons.forEach(lesson => {
        if (enrollment.bookmarkedLessons.includes(lesson._id)) {
          bookmarkedLessons.push({
            lessonId: lesson._id,
            lessonTitle: lesson.title,
            lessonType: lesson.type,
            lessonDuration: lesson.duration,
            moduleTitle: module.title,
            moduleId: module._id
          });
        }
      });
    });

    res.json({
      success: true,
      data: bookmarkedLessons
    });
  })
);

// Resume from last position
router.get('/:enrollmentId/resume',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    
    const enrollment = await Enrollment.findById(enrollmentId)
      .populate({
        path: 'course',
        select: 'title modules',
        populate: {
          path: 'modules',
          select: 'title lessons order',
          populate: {
            path: 'lessons',
            select: 'title type duration order'
          }
        }
      });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Find the next incomplete lesson
    let nextLesson = null;
    let nextModule = null;
    
    for (const module of enrollment.course.modules) {
      for (const lesson of module.lessons) {
        if (!enrollment.completedLessons.includes(lesson._id)) {
          nextLesson = lesson;
          nextModule = module;
          break;
        }
      }
      if (nextLesson) break;
    }

    // If all lessons are completed, return the last lesson
    if (!nextLesson) {
      const lastModule = enrollment.course.modules[enrollment.course.modules.length - 1];
      const lastLesson = lastModule.lessons[lastModule.lessons.length - 1];
      nextLesson = lastLesson;
      nextModule = lastModule;
    }

    res.json({
      success: true,
      data: {
        nextLesson: {
          lessonId: nextLesson._id,
          lessonTitle: nextLesson.title,
          lessonType: nextLesson.type,
          lessonDuration: nextLesson.duration,
          lessonOrder: nextLesson.order
        },
        nextModule: {
          moduleId: nextModule._id,
          moduleTitle: nextModule.title,
          moduleOrder: nextModule.order
        },
        progress: enrollment.progress,
        completedLessons: enrollment.completedLessons.length
      }
    });
  })
);

// Get enrollment statistics
router.get('/:enrollmentId/stats',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const course = await Course.findById(enrollment.course);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const totalLessons = course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
    const totalModules = course.modules.length;
    const completedModules = course.modules.filter(module => 
      module.lessons.every(lesson => 
        enrollment.completedLessons.includes(lesson._id)
      )
    ).length;

    const totalTimeSpent = Array.from(enrollment.lessonTimeSpent.values()).reduce((sum, time) => sum + time, 0);
    const averageTimePerLesson = totalTimeSpent / Math.max(enrollment.completedLessons.length, 1);

    const stats = {
      progress: enrollment.progress,
      completedLessons: enrollment.completedLessons.length,
      totalLessons,
      completedModules,
      totalModules,
      totalTimeSpent,
      averageTimePerLesson: Math.round(averageTimePerLesson),
      bookmarkedLessons: enrollment.bookmarkedLessons.length,
      notesCount: Array.from(enrollment.lessonNotes.values()).reduce((sum, notes) => sum + notes.length, 0),
      enrollmentDate: enrollment.enrolledAt,
      lastActivity: enrollment.lastActivityAt,
      status: enrollment.status
    };

    res.json({
      success: true,
      data: stats
    });
  })
);

// Cancel enrollment
router.delete('/:enrollmentId',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if user owns this enrollment
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if enrollment can be cancelled
    if (enrollment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel completed enrollment'
      });
    }

    enrollment.status = 'cancelled';
    enrollment.cancelledAt = new Date();
    await enrollment.save();

    // Update course enrollment count
    await Course.findByIdAndUpdate(enrollment.course, {
      $inc: { enrollmentCount: -1 }
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { coursesEnrolled: -1 }
    });

    res.json({
      success: true,
      message: 'Enrollment cancelled successfully'
    });
  })
);

module.exports = router;
