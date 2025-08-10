import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Lesson title is required'],
    trim: true,
    maxlength: [100, 'Lesson title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Lesson description cannot exceed 500 characters']
  },
  type: {
    type: String,
    enum: ['video', 'text', 'quiz', 'assignment', 'download'],
    default: 'video'
  },
  content: {
    videoUrl: String,
    videoDuration: Number, // in seconds
    textContent: String,
    attachments: [{
      name: String,
      url: String,
      size: Number,
      type: String
    }]
  },
  order: {
    type: Number,
    required: true
  },
  isFree: {
    type: Boolean,
    default: false
  },
  estimatedDuration: Number, // in minutes
  requirements: [String],
  learningObjectives: [String],
  isPublished: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const moduleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Module title is required'],
    trim: true,
    maxlength: [100, 'Module title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Module description cannot exceed 500 characters']
  },
  order: {
    type: Number,
    required: true
  },
  lessons: [lessonSchema],
  isPublished: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: [100, 'Course title cannot exceed 100 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    maxlength: [1000, 'Course description cannot exceed 1000 characters']
  },
  shortDescription: {
    type: String,
    maxlength: [200, 'Short description cannot exceed 200 characters']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Instructor is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['programming', 'design', 'business', 'marketing', 'lifestyle', 'health', 'music', 'photography', 'other']
  },
  subcategory: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: [true, 'Course level is required']
  },
  language: {
    type: String,
    default: 'English'
  },
  thumbnail: {
    type: String,
    required: [true, 'Course thumbnail is required']
  },
  previewVideo: {
    url: String,
    duration: Number
  },
  modules: [moduleSchema],
  pricing: {
    originalPrice: {
      type: Number,
      required: [true, 'Original price is required']
    },
    discountedPrice: {
      type: Number,
      default: null
    },
    isFree: {
      type: Boolean,
      default: false
    },
    currency: {
      type: String,
      default: 'USD'
    },
    discountPercentage: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  enrollment: {
    totalEnrolled: {
      type: Number,
      default: 0
    },
    maxStudents: {
      type: Number,
      default: null
    },
    isEnrollmentOpen: {
      type: Boolean,
      default: true
    }
  },
  requirements: [{
    type: String,
    trim: true
  }],
  learningObjectives: [{
    type: String,
    trim: true
  }],
  targetAudience: [{
    type: String,
    trim: true
  }],
  features: [{
    type: String,
    trim: true
  }],
  certificates: {
    enabled: {
      type: Boolean,
      default: true
    },
    template: String,
    requirements: {
      minProgress: {
        type: Number,
        default: 80
      },
      minQuizScore: {
        type: Number,
        default: 70
      }
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [500, 'Review comment cannot exceed 500 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  ratings: {
    average: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      default: 0
    },
    distribution: {
      1: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      5: { type: Number, default: 0 }
    }
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived', 'pending'],
    default: 'draft'
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  approvalDate: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  analytics: {
    totalViews: { type: Number, default: 0 },
    totalWatchTime: { type: Number, default: 0 }, // in seconds
    completionRate: { type: Number, default: 0 },
    averageProgress: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for total course duration
courseSchema.virtual('totalDuration').get(function() {
  let total = 0;
  this.modules.forEach(module => {
    module.lessons.forEach(lesson => {
      if (lesson.estimatedDuration) {
        total += lesson.estimatedDuration;
      }
    });
  });
  return total;
});

// Virtual for total lessons count
courseSchema.virtual('totalLessons').get(function() {
  return this.modules.reduce((total, module) => total + module.lessons.length, 0);
});

// Virtual for current price
courseSchema.virtual('currentPrice').get(function() {
  if (this.pricing.isFree) return 0;
  return this.pricing.discountedPrice || this.pricing.originalPrice;
});

// Virtual for discount amount
courseSchema.virtual('discountAmount').get(function() {
  if (this.pricing.isFree || !this.pricing.discountedPrice) return 0;
  return this.pricing.originalPrice - this.pricing.discountedPrice;
});

// Indexes for search and filtering
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ category: 1, level: 1, status: 1 });
courseSchema.index({ instructor: 1, status: 1 });
courseSchema.index({ isFeatured: 1, status: 1 });

// Pre-save middleware to generate slug
courseSchema.pre('save', function(next) {
  if (!this.isModified('title')) return next();
  
  this.slug = this.title
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-');
  
  next();
});

// Method to update ratings
courseSchema.methods.updateRatings = function() {
  if (this.reviews.length === 0) {
    this.ratings.average = 0;
    this.ratings.total = 0;
    return;
  }
  
  const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
  this.ratings.average = Math.round((totalRating / this.reviews.length) * 10) / 10;
  this.ratings.total = this.reviews.length;
  
  // Reset distribution
  this.ratings.distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  
  // Calculate distribution
  this.reviews.forEach(review => {
    this.ratings.distribution[review.rating]++;
  });
  
  return this.save();
};

// Method to add review
courseSchema.methods.addReview = function(review) {
  this.reviews.push(review);
  return this.updateRatings();
};

// Method to check if user can access course
courseSchema.methods.canAccess = function(userId, enrollment) {
  if (this.pricing.isFree) return true;
  if (!enrollment) return false;
  return enrollment.status === 'active' && enrollment.isExpired === false;
};

export default mongoose.model('Course', courseSchema);
