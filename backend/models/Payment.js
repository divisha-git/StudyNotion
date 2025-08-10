import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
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
  amount: {
    type: Number,
    required: [true, 'Payment amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    default: 'USD',
    uppercase: true
  },
  paymentMethod: {
    type: String,
    enum: ['stripe', 'razorpay', 'paypal', 'bank_transfer', 'crypto', 'coupon'],
    required: [true, 'Payment method is required']
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  gateway: {
    name: {
      type: String,
      required: [true, 'Gateway name is required']
    },
    transactionId: String,
    paymentIntentId: String,
    chargeId: String,
    orderId: String,
    reference: String,
    gatewayResponse: mongoose.Schema.Types.Mixed
  },
  billing: {
    firstName: {
      type: String,
      required: [true, 'First name is required']
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required']
    },
    email: {
      type: String,
      required: [true, 'Email is required']
    },
    phone: String,
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      postalCode: String,
      country: String
    }
  },
  items: [{
    type: {
      type: String,
      enum: ['course', 'subscription', 'bundle', 'addon'],
      default: 'course'
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    name: String,
    description: String,
    quantity: {
      type: Number,
      default: 1
    },
    unitPrice: Number,
    totalPrice: Number
  }],
  discounts: [{
    type: {
      type: String,
      enum: ['coupon', 'promo', 'loyalty', 'referral', 'student', 'bulk']
    },
    code: String,
    description: String,
    amount: Number,
    percentage: Number
  }],
  taxes: [{
    name: String,
    rate: Number,
    amount: Number
  }],
  fees: [{
    name: String,
    amount: Number,
    description: String
  }],
  totals: {
    subtotal: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    fee: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    }
  },
  metadata: {
    source: {
      type: String,
      enum: ['web', 'mobile', 'api', 'admin'],
      default: 'web'
    },
    userAgent: String,
    ipAddress: String,
    referrer: String,
    utmSource: String,
    utmMedium: String,
    utmCampaign: String,
    utmTerm: String,
    utmContent: String
  },
  timeline: {
    created: {
      type: Date,
      default: Date.now
    },
    initiated: Date,
    processing: Date,
    completed: Date,
    failed: Date,
    cancelled: Date,
    refunded: Date
  },
  refunds: [{
    amount: {
      type: Number,
      required: true
    },
    reason: {
      type: String,
      enum: ['customer_request', 'duplicate_charge', 'fraudulent', 'product_not_received', 'product_defective', 'other'],
      required: true
    },
    description: String,
    refundedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    refundedAt: {
      type: Date,
      default: Date.now
    },
    gatewayRefundId: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending'
    }
  }],
  webhooks: [{
    event: String,
    payload: mongoose.Schema.Types.Mixed,
    receivedAt: {
      type: Date,
      default: Date.now
    },
    processed: {
      type: Boolean,
      default: false
    },
    processingError: String
  }],
  notes: [{
    content: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    addedAt: {
      type: Date,
      default: Date.now
    },
    isInternal: {
      type: Boolean,
      default: false
    }
  }],
  risk: {
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    factors: [String],
    flagged: {
      type: Boolean,
      default: false
    },
    reviewRequired: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for payment status
paymentSchema.virtual('isSuccessful').get(function() {
  return this.status === 'completed';
});

// Virtual for is refundable
paymentSchema.virtual('isRefundable').get(function() {
  return this.status === 'completed' && this.totals.total > 0;
});

// Virtual for refunded amount
paymentSchema.virtual('totalRefunded').get(function() {
  return this.refunds.reduce((total, refund) => total + refund.amount, 0);
});

// Virtual for remaining amount
paymentSchema.virtual('remainingAmount').get(function() {
  return this.totals.total - this.totalRefunded;
});

// Indexes for performance
paymentSchema.index({ user: 1, status: 1 });
paymentSchema.index({ course: 1, status: 1 });
paymentSchema.index({ 'gateway.transactionId': 1 });
paymentSchema.index({ 'gateway.paymentIntentId': 1 });
paymentSchema.index({ status: 1, createdAt: 1 });
paymentSchema.index({ 'billing.email': 1 });

// Pre-save middleware to update timeline
paymentSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    const now = new Date();
    
    switch (this.status) {
      case 'processing':
        this.timeline.processing = now;
        break;
      case 'completed':
        this.timeline.completed = now;
        break;
      case 'failed':
        this.timeline.failed = now;
        break;
      case 'cancelled':
        this.timeline.cancelled = now;
        break;
      case 'refunded':
        this.timeline.refunded = now;
        break;
    }
  }
  
  next();
});

// Method to add webhook
paymentSchema.methods.addWebhook = function(webhook) {
  this.webhooks.push(webhook);
  return this.save();
};

// Method to process webhook
paymentSchema.methods.processWebhook = function(webhookId) {
  const webhook = this.webhooks.id(webhookId);
  if (webhook) {
    webhook.processed = true;
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to add note
paymentSchema.methods.addNote = function(note) {
  this.notes.push(note);
  return this.save();
};

// Method to add refund
paymentSchema.methods.addRefund = function(refund) {
  this.refunds.push(refund);
  
  // Update payment status if fully refunded
  if (this.totalRefunded >= this.totals.total) {
    this.status = 'refunded';
  } else if (this.totalRefunded > 0) {
    this.status = 'partially_refunded';
  }
  
  return this.save();
};

// Method to calculate totals
paymentSchema.methods.calculateTotals = function() {
  // Calculate subtotal
  this.totals.subtotal = this.items.reduce((total, item) => {
    return total + (item.totalPrice || 0);
  }, 0);
  
  // Calculate total discount
  this.totals.discount = this.discounts.reduce((total, discount) => {
    if (discount.amount) {
      return total + discount.amount;
    } else if (discount.percentage) {
      return total + (this.totals.subtotal * discount.percentage / 100);
    }
    return total;
  }, 0);
  
  // Calculate total tax
  this.totals.tax = this.taxes.reduce((total, tax) => {
    return total + tax.amount;
  }, 0);
  
  // Calculate total fees
  this.totals.fee = this.fees.reduce((total, fee) => {
    return total + fee.amount;
  }, 0);
  
  // Calculate final total
  this.totals.total = this.totals.subtotal - this.totals.discount + this.totals.tax + this.totals.fee;
  
  return this.save();
};

// Static method to get payment statistics
paymentSchema.statics.getStatistics = async function(userId, period = 'month') {
  const now = new Date();
  let startDate;
  
  switch (period) {
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(0);
  }
  
  const stats = await this.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startDate },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalPayments: { $sum: 1 },
        totalAmount: { $sum: '$totals.total' },
        averageAmount: { $avg: '$totals.total' }
      }
    }
  ]);
  
  return stats[0] || { totalPayments: 0, totalAmount: 0, averageAmount: 0 };
};

// Static method to get revenue analytics
paymentSchema.statics.getRevenueAnalytics = async function(period = 'month', limit = 12) {
  const now = new Date();
  let groupBy;
  let startDate;
  
  switch (period) {
    case 'day':
      groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
      startDate = new Date(now.getTime() - limit * 24 * 60 * 60 * 1000);
      break;
    case 'week':
      groupBy = { $week: '$createdAt' };
      startDate = new Date(now.getTime() - limit * 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
      startDate = new Date(now.getFullYear(), now.getMonth() - limit, 1);
      break;
    default:
      groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
      startDate = new Date(now.getFullYear(), now.getMonth() - limit, 1);
  }
  
  return await this.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: groupBy,
        revenue: { $sum: '$totals.total' },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    },
    {
      $limit: limit
    }
  ]);
};

export default mongoose.model('Payment', paymentSchema);
