const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const { authenticateToken, requireRole, requireInstructor, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateRequest, asyncHandler } = require('../middleware/errorHandler');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// Validation schemas
const courseValidation = [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('level').isIn(['beginner', 'intermediate', 'advanced']).withMessage('Level must be beginner, intermediate, or advanced'),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be a positive integer'),
  body('modules').isArray({ min: 1 }).withMessage('At least one module is required'),
  body('modules.*.title').trim().notEmpty().withMessage('Module title is required'),
  body('modules.*.lessons').isArray({ min: 1 }).withMessage('Each module must have at least one lesson'),
  body('modules.*.lessons.*.title').trim().notEmpty().withMessage('Lesson title is required'),
  body('modules.*.lessons.*.type').isIn(['video', 'text', 'quiz', 'assignment']).withMessage('Lesson type must be video, text, quiz, or assignment'),
  body('modules.*.lessons.*.duration').isInt({ min: 1 }).withMessage('Lesson duration must be a positive integer')
];

const moduleValidation = [
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Module title must be between 3 and 100 characters'),
  body('description').trim().isLength({ min: 10, max: 500 }).withMessage('Module description must be between 10 and 500 characters'),
  body('order').isInt({ min: 1 }).withMessage('Module order must be a positive integer')
];

const lessonValidation = [
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Lesson title must be between 3 and 100 characters'),
  body('type').isIn(['video', 'text', 'quiz', 'assignment']).withMessage('Lesson type must be video, text, quiz, or assignment'),
  body('duration').isInt({ min: 1 }).withMessage('Lesson duration must be a positive integer'),
  body('order').isInt({ min: 1 }).withMessage('Lesson order must be a positive integer')
];

// Get all courses (public)
router.get('/', 
  optionalAuth,
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 12,
      category,
      level,
      priceMin,
      priceMax,
      rating,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { isPublished: true };
    
    if (category) filter.category = category;
    if (level) filter.level = level;
    if (priceMin || priceMax) {
      filter.price = {};
      if (priceMin) filter.price.$gte = parseFloat(priceMin);
      if (priceMax) filter.price.$lte = parseFloat(priceMax);
    }
    if (rating) filter.rating = { $gte: parseFloat(rating) };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get courses with pagination
    const courses = await Course.find(filter)
      .select('title description price category level duration rating enrollmentCount instructor thumbnail')
      .populate('instructor', 'firstName lastName avatar')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Course.countDocuments(filter);

    // Add enrollment status for authenticated users
    if (req.user) {
      const enrollments = await Enrollment.find({ 
        user: req.user.id, 
        course: { $in: courses.map(c => c._id) } 
      });
      
      courses.forEach(course => {
        const enrollment = enrollments.find(e => e.course.toString() === course._id.toString());
        course.enrollmentStatus = enrollment ? enrollment.status : null;
        course.progress = enrollment ? enrollment.progress : 0;
      });
    }

    res.json({
      success: true,
      data: {
        courses,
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

// Get course by ID (public with enrollment check)
router.get('/:courseId', 
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId)
      .populate('instructor', 'firstName lastName avatar bio')
      .populate('reviews.user', 'firstName lastName avatar');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (!course.isPublished) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user is enrolled
    let enrollment = null;
    if (req.user) {
      enrollment = await Enrollment.findOne({ 
        user: req.user.id, 
        course: courseId 
      });
    }

    // Prepare course data based on enrollment status
    const courseData = {
      _id: course._id,
      title: course.title,
      description: course.description,
      price: course.price,
      category: course.category,
      level: course.level,
      duration: course.duration,
      rating: course.rating,
      reviewCount: course.reviews.length,
      enrollmentCount: course.enrollmentCount,
      instructor: course.instructor,
      thumbnail: course.thumbnail,
      tags: course.tags,
      requirements: course.requirements,
      outcomes: course.outcomes,
      createdAt: course.createdAt,
      enrollmentStatus: enrollment ? enrollment.status : null,
      progress: enrollment ? enrollment.progress : 0
    };

    // Add modules and lessons for enrolled users
    if (enrollment && enrollment.status === 'active') {
      courseData.modules = course.modules.map(module => ({
        _id: module._id,
        title: module.title,
        description: module.description,
        order: module.order,
        lessons: module.lessons.map(lesson => ({
          _id: lesson._id,
          title: lesson.title,
          type: lesson.type,
          duration: lesson.duration,
          order: lesson.order,
          isCompleted: enrollment.completedLessons.includes(lesson._id.toString())
        }))
      }));
    }

    // Add reviews (limited for non-enrolled users)
    if (enrollment && enrollment.status === 'active') {
      courseData.reviews = course.reviews;
    } else {
      courseData.reviews = course.reviews.slice(0, 3); // Show only 3 reviews
    }

    res.json({
      success: true,
      data: courseData
    });
  })
);

// Create new course (instructor only)
router.post('/',
  authenticateToken,
  requireInstructor,
  courseValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const courseData = {
      ...req.body,
      instructor: req.user.id,
      isPublished: false // Start as draft
    };

    const course = new Course(courseData);
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: course
    });
  })
);

// Update course (instructor only)
router.put('/:courseId',
  authenticateToken,
  requireInstructor,
  courseValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user is the instructor
    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own courses'
      });
    }

    // Update course
    Object.assign(course, req.body);
    await course.save();

    res.json({
      success: true,
      message: 'Course updated successfully',
      data: course
    });
  })
);

// Publish/Unpublish course (instructor only)
router.patch('/:courseId/publish',
  authenticateToken,
  requireInstructor,
  asyncHandler(async (req, res) => {
    const { courseId } = req.params;
    const { isPublished } = req.body;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage your own courses'
      });
    }

    course.isPublished = isPublished;
    await course.save();

    res.json({
      success: true,
      message: `Course ${isPublished ? 'published' : 'unpublished'} successfully`,
      data: { isPublished: course.isPublished }
    });
  })
);

// Add module to course (instructor only)
router.post('/:courseId/modules',
  authenticateToken,
  requireInstructor,
  moduleValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own courses'
      });
    }

    // Set order if not provided
    if (!req.body.order) {
      req.body.order = course.modules.length + 1;
    }

    course.modules.push(req.body);
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Module added successfully',
      data: course.modules[course.modules.length - 1]
    });
  })
);

// Update module (instructor only)
router.put('/:courseId/modules/:moduleId',
  authenticateToken,
  requireInstructor,
  moduleValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { courseId, moduleId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own courses'
      });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    Object.assign(module, req.body);
    await course.save();

    res.json({
      success: true,
      message: 'Module updated successfully',
      data: module
    });
  })
);

// Delete module (instructor only)
router.delete('/:courseId/modules/:moduleId',
  authenticateToken,
  requireInstructor,
  asyncHandler(async (req, res) => {
    const { courseId, moduleId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own courses'
      });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    module.remove();
    await course.save();

    res.json({
      success: true,
      message: 'Module deleted successfully'
    });
  })
);

// Add lesson to module (instructor only)
router.post('/:courseId/modules/:moduleId/lessons',
  authenticateToken,
  requireInstructor,
  lessonValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { courseId, moduleId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own courses'
      });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    // Set order if not provided
    if (!req.body.order) {
      req.body.order = module.lessons.length + 1;
    }

    module.lessons.push(req.body);
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Lesson added successfully',
      data: module.lessons[module.lessons.length - 1]
    });
  })
);

// Update lesson (instructor only)
router.put('/:courseId/modules/:moduleId/lessons/:lessonId',
  authenticateToken,
  requireInstructor,
  lessonValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { courseId, moduleId, lessonId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own courses'
      });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    const lesson = module.lessons.id(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    Object.assign(lesson, req.body);
    await course.save();

    res.json({
      success: true,
      message: 'Lesson updated successfully',
      data: lesson
    });
  })
);

// Delete lesson (instructor only)
router.delete('/:courseId/modules/:moduleId/lessons/:lessonId',
  authenticateToken,
  requireInstructor,
  asyncHandler(async (req, res) => {
    const { courseId, moduleId, lessonId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own courses'
      });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    const lesson = module.lessons.id(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    lesson.remove();
    await course.save();

    res.json({
      success: true,
      message: 'Lesson deleted successfully'
    });
  })
);

// Get course analytics (instructor only)
router.get('/:courseId/analytics',
  authenticateToken,
  requireInstructor,
  asyncHandler(async (req, res) => {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only view analytics for your own courses'
      });
    }

    // Get enrollment statistics
    const enrollments = await Enrollment.find({ course: courseId });
    const activeEnrollments = enrollments.filter(e => e.status === 'active');
    const completedEnrollments = enrollments.filter(e => e.status === 'completed');

    // Calculate average progress
    const totalProgress = activeEnrollments.reduce((sum, e) => sum + e.progress, 0);
    const avgProgress = activeEnrollments.length > 0 ? totalProgress / activeEnrollments.length : 0;

    // Get recent enrollments
    const recentEnrollments = await Enrollment.find({ course: courseId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'firstName lastName email');

    const analytics = {
      totalEnrollments: enrollments.length,
      activeEnrollments: activeEnrollments.length,
      completedEnrollments: completedEnrollments.length,
      averageProgress: Math.round(avgProgress * 100) / 100,
      completionRate: enrollments.length > 0 ? (completedEnrollments.length / enrollments.length) * 100 : 0,
      recentEnrollments,
      revenue: enrollments.reduce((sum, e) => sum + (e.payment?.amount || 0), 0)
    };

    res.json({
      success: true,
      data: analytics
    });
  })
);

// Get course categories (public)
router.get('/categories/list',
  asyncHandler(async (req, res) => {
    const categories = await Course.distinct('category');
    
    res.json({
      success: true,
      data: categories
    });
  })
);

// Get featured courses (public)
router.get('/featured/list',
  asyncHandler(async (req, res) => {
    const featuredCourses = await Course.find({ 
      isPublished: true,
      isFeatured: true 
    })
    .select('title description price category level duration rating enrollmentCount instructor thumbnail')
    .populate('instructor', 'firstName lastName avatar')
    .limit(6);

    res.json({
      success: true,
      data: featuredCourses
    });
  })
);

// Get instructor courses (public)
router.get('/instructor/:instructorId',
  asyncHandler(async (req, res) => {
    const { instructorId } = req.params;
    const { page = 1, limit = 12 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const courses = await Course.find({ 
      instructor: instructorId,
      isPublished: true 
    })
    .select('title description price category level duration rating enrollmentCount thumbnail')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const total = await Course.countDocuments({ 
      instructor: instructorId,
      isPublished: true 
    });

    res.json({
      success: true,
      data: {
        courses,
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

module.exports = router;
