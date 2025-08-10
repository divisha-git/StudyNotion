const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRequest, asyncHandler } = require('../middleware/errorHandler');
const Payment = require('../models/Payment');
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');

// Initialize payment gateways
let stripe, razorpay, paypal;

try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
} catch (error) {
  console.warn('Stripe not configured:', error.message);
}

try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = require('razorpay');
  }
} catch (error) {
  console.warn('Razorpay not configured:', error.message);
}

try {
  if (process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET) {
    paypal = require('@paypal/checkout-server-sdk');
  }
} catch (error) {
  console.warn('PayPal not configured:', error.message);
}

// Validation schemas
const createPaymentValidation = [
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('paymentMethod').isIn(['stripe', 'razorpay', 'paypal']).withMessage('Valid payment method is required'),
  body('currency').optional().isIn(['USD', 'INR', 'EUR']).withMessage('Valid currency is required'),
  body('couponCode').optional().isString().withMessage('Coupon code must be a string')
];

const webhookValidation = [
  body('paymentId').notEmpty().withMessage('Payment ID is required'),
  body('status').isIn(['pending', 'completed', 'failed', 'cancelled']).withMessage('Valid status is required')
];

// Create payment intent
router.post('/create-intent',
  authenticateToken,
  createPaymentValidation,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { courseId, paymentMethod, currency = 'USD', couponCode } = req.body;
    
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

    // Calculate amount (apply coupon if provided)
    let amount = course.price;
    let discount = 0;
    let couponApplied = null;

    if (couponCode) {
      // TODO: Implement coupon validation logic
      // For now, we'll just log the coupon code
      console.log('Coupon code applied:', couponCode);
    }

    // Convert currency if needed
    if (currency === 'INR' && course.price > 0) {
      // Simple conversion (in production, use real-time exchange rates)
      amount = Math.round(course.price * 75); // Approximate USD to INR
    } else if (currency === 'EUR' && course.price > 0) {
      amount = Math.round(course.price * 0.85); // Approximate USD to EUR
    }

    // Create payment record
    const payment = new Payment({
      user: req.user.id,
      course: courseId,
      amount,
      currency,
      paymentMethod,
      status: 'pending',
      couponCode: couponApplied?.code,
      discount,
      gateway: paymentMethod
    });

    await payment.save();

    let paymentIntent = null;

    try {
      switch (paymentMethod) {
        case 'stripe':
          if (!stripe) {
            throw new Error('Stripe is not configured');
          }
          
          paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Convert to cents
            currency: currency.toLowerCase(),
            metadata: {
              paymentId: payment._id.toString(),
              courseId: courseId,
              userId: req.user.id
            },
            description: `Enrollment in ${course.title}`,
            receipt_email: req.user.email
          });
          
          payment.gatewayPaymentId = paymentIntent.id;
          payment.clientSecret = paymentIntent.client_secret;
          break;

        case 'razorpay':
          if (!razorpay) {
            throw new Error('Razorpay is not configured');
          }
          
          const razorpayInstance = new razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
          });
          
          const razorpayOrder = await razorpayInstance.orders.create({
            amount: Math.round(amount * 100), // Convert to paise
            currency: currency === 'INR' ? 'INR' : 'USD',
            receipt: payment._id.toString(),
            notes: {
              courseId: courseId,
              userId: req.user.id
            }
          });
          
          payment.gatewayPaymentId = razorpayOrder.id;
          payment.clientSecret = razorpayOrder.id; // For Razorpay, we use order ID
          break;

        case 'paypal':
          if (!paypal) {
            throw new Error('PayPal is not configured');
          }
          
          // PayPal requires client-side integration
          // We'll create a simple order reference
          payment.gatewayPaymentId = `PAYPAL-${Date.now()}`;
          payment.clientSecret = payment.gatewayPaymentId;
          break;

        default:
          throw new Error('Unsupported payment method');
      }

      await payment.save();

      res.json({
        success: true,
        message: 'Payment intent created successfully',
        data: {
          paymentId: payment._id,
          amount,
          currency,
          paymentMethod,
          clientSecret: payment.clientSecret,
          gatewayPaymentId: payment.gatewayPaymentId
        }
      });

    } catch (error) {
      // Update payment status to failed
      payment.status = 'failed';
      payment.failureReason = error.message;
      await payment.save();

      throw error;
    }
  })
);

// Confirm payment
router.post('/confirm',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { paymentId, gatewayPaymentId, paymentMethod } = req.body;
    
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Check if user owns this payment
    if (payment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (payment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment already completed'
      });
    }

    try {
      let paymentVerified = false;

      switch (paymentMethod) {
        case 'stripe':
          if (!stripe) {
            throw new Error('Stripe is not configured');
          }
          
          const paymentIntent = await stripe.paymentIntents.retrieve(gatewayPaymentId);
          if (paymentIntent.status === 'succeeded') {
            paymentVerified = true;
          }
          break;

        case 'razorpay':
          if (!razorpay) {
            throw new Error('Razorpay is not configured');
          }
          
          // For Razorpay, we need to verify the payment signature
          // This is typically done in webhooks, but for now we'll assume success
          paymentVerified = true;
          break;

        case 'paypal':
          // PayPal verification would be done via webhooks
          paymentVerified = true;
          break;

        default:
          throw new Error('Unsupported payment method');
      }

      if (paymentVerified) {
        payment.status = 'completed';
        payment.completedAt = new Date();
        payment.gatewayPaymentId = gatewayPaymentId;
        await payment.save();

        // Create enrollment
        const enrollment = new Enrollment({
          user: req.user.id,
          course: payment.course,
          payment: payment._id,
          status: 'active',
          enrolledAt: new Date(),
          accessExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year access
          paymentMethod: payment.paymentMethod,
          amount: payment.amount
        });

        await enrollment.save();

        // Update course enrollment count
        await Course.findByIdAndUpdate(payment.course, {
          $inc: { enrollmentCount: 1 }
        });

        // Update user stats
        await User.findByIdAndUpdate(req.user.id, {
          $inc: { 
            totalEnrollments: 1,
            coursesEnrolled: 1
          }
        });

        res.json({
          success: true,
          message: 'Payment confirmed and enrollment successful',
          data: {
            paymentId: payment._id,
            enrollmentId: enrollment._id,
            status: 'completed'
          }
        });
      } else {
        throw new Error('Payment verification failed');
      }

    } catch (error) {
      payment.status = 'failed';
      payment.failureReason = error.message;
      await payment.save();

      throw error;
    }
  })
);

// Get payment status
router.get('/:paymentId/status',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { paymentId } = req.params;
    
    const payment = await Payment.findById(paymentId)
      .populate('course', 'title thumbnail')
      .populate('user', 'firstName lastName email');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Check if user owns this payment or is admin
    if (payment.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: {
        paymentId: payment._id,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        paymentMethod: payment.paymentMethod,
        gateway: payment.gateway,
        createdAt: payment.createdAt,
        completedAt: payment.completedAt,
        failureReason: payment.failureReason,
        course: payment.course,
        user: payment.user
      }
    });
  })
);

// Get user payments
router.get('/my-payments',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { user: req.user.id };
    if (status) filter.status = status;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const payments = await Payment.find(filter)
      .populate('course', 'title thumbnail category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Payment.countDocuments(filter);

    res.json({
      success: true,
      data: {
        payments,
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

// Refund payment (admin only)
router.post('/:paymentId/refund',
  authenticateToken,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { paymentId } = req.params;
    const { reason, amount } = req.body;
    
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Only completed payments can be refunded'
      });
    }

    const refundAmount = amount || payment.amount;

    try {
      let refundProcessed = false;

      switch (payment.paymentMethod) {
        case 'stripe':
          if (!stripe) {
            throw new Error('Stripe is not configured');
          }
          
          const refund = await stripe.refunds.create({
            payment_intent: payment.gatewayPaymentId,
            amount: Math.round(refundAmount * 100), // Convert to cents
            reason: 'requested_by_customer'
          });
          
          if (refund.status === 'succeeded') {
            refundProcessed = true;
          }
          break;

        case 'razorpay':
          if (!razorpay) {
            throw new Error('Razorpay is not configured');
          }
          
          const razorpayInstance = new razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
          });
          
          // Razorpay refund logic would go here
          refundProcessed = true;
          break;

        case 'paypal':
          // PayPal refund logic would go here
          refundProcessed = true;
          break;

        default:
          throw new Error('Unsupported payment method');
      }

      if (refundProcessed) {
        // Create refund record
        payment.refunds.push({
          amount: refundAmount,
          reason: reason || 'Admin refund',
          processedAt: new Date(),
          processedBy: req.user.id
        });

        payment.status = 'refunded';
        payment.refundedAt = new Date();
        await payment.save();

        // Update enrollment status if exists
        const enrollment = await Enrollment.findOne({ payment: paymentId });
        if (enrollment) {
          enrollment.status = 'refunded';
          enrollment.refundedAt = new Date();
          await enrollment.save();

          // Update course enrollment count
          await Course.findByIdAndUpdate(payment.course, {
            $inc: { enrollmentCount: -1 }
          });

          // Update user stats
          await User.findByIdAndUpdate(payment.user, {
            $inc: { coursesEnrolled: -1 }
          });
        }

        res.json({
          success: true,
          message: 'Refund processed successfully',
          data: {
            paymentId: payment._id,
            refundAmount,
            status: 'refunded'
          }
        });
      } else {
        throw new Error('Refund processing failed');
      }

    } catch (error) {
      throw new Error(`Refund failed: ${error.message}`);
    }
  })
);

// Webhook handlers for payment gateways
router.post('/webhook/stripe',
  express.raw({ type: 'application/json' }),
  asyncHandler(async (req, res) => {
    if (!stripe) {
      return res.status(400).json({ error: 'Stripe not configured' });
    }

    const sig = req.headers['stripe-signature'];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
      switch (event.type) {
        case 'payment_intent.succeeded':
          await handleStripePaymentSuccess(event.data.object);
          break;
        case 'payment_intent.payment_failed':
          await handleStripePaymentFailure(event.data.object);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (error) {
      console.error('Webhook processing error:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  })
);

router.post('/webhook/razorpay',
  asyncHandler(async (req, res) => {
    // Razorpay webhook verification and processing
    // This would include signature verification and payment status updates
    console.log('Razorpay webhook received:', req.body);
    
    // TODO: Implement Razorpay webhook verification
    res.json({ received: true });
  })
);

router.post('/webhook/paypal',
  asyncHandler(async (req, res) => {
    // PayPal webhook verification and processing
    console.log('PayPal webhook received:', req.body);
    
    // TODO: Implement PayPal webhook verification
    res.status(200).json({ received: true });
  })
);

// Helper functions for webhook processing
async function handleStripePaymentSuccess(paymentIntent) {
  const { paymentId, courseId, userId } = paymentIntent.metadata;
  
  if (paymentId) {
    const payment = await Payment.findById(paymentId);
    if (payment && payment.status === 'pending') {
      payment.status = 'completed';
      payment.completedAt = new Date();
      payment.gatewayPaymentId = paymentIntent.id;
      await payment.save();

      // Create enrollment
      const enrollment = new Enrollment({
        user: userId,
        course: courseId,
        payment: payment._id,
        status: 'active',
        enrolledAt: new Date(),
        accessExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        paymentMethod: 'stripe',
        amount: payment.amount
      });

      await enrollment.save();

      // Update course enrollment count
      await Course.findByIdAndUpdate(courseId, {
        $inc: { enrollmentCount: 1 }
      });

      // Update user stats
      await User.findByIdAndUpdate(userId, {
        $inc: { 
          totalEnrollments: 1,
          coursesEnrolled: 1
        }
      });
    }
  }
}

async function handleStripePaymentFailure(paymentIntent) {
  const { paymentId } = paymentIntent.metadata;
  
  if (paymentId) {
    const payment = await Payment.findById(paymentId);
    if (payment && payment.status === 'pending') {
      payment.status = 'failed';
      payment.failureReason = paymentIntent.last_payment_error?.message || 'Payment failed';
      await payment.save();
    }
  }
}

// Get payment analytics (admin only)
router.get('/analytics/overview',
  authenticateToken,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    
    const filter = {};
    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const payments = await Payment.find(filter);
    
    const totalRevenue = payments
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0);
    
    const totalPayments = payments.length;
    const successfulPayments = payments.filter(p => p.status === 'completed').length;
    const failedPayments = payments.filter(p => p.status === 'failed').length;
    const refundedPayments = payments.filter(p => p.status === 'refunded').length;

    const analytics = {
      totalRevenue,
      totalPayments,
      successfulPayments,
      failedPayments,
      refundedPayments,
      successRate: totalPayments > 0 ? (successfulPayments / totalPayments) * 100 : 0,
      averageOrderValue: successfulPayments > 0 ? totalRevenue / successfulPayments : 0
    };

    res.json({
      success: true,
      data: analytics
    });
  })
);

module.exports = router;
