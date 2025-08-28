const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Booking must belong to a user']
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Booking must have a provider']
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: [true, 'Booking must be for a service']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  scheduledDate: {
    type: Date,
    required: [true, 'Please provide a scheduled date']
  },
  scheduledTime: {
    type: String,
    required: [true, 'Please provide a scheduled time']
  },
  duration: {
    type: Number, // in hours
    required: [true, 'Please provide service duration']
  },
  location: {
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  price: {
    type: Number,
    required: [true, 'Please provide booking price']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'stripe', 'cash'],
    default: 'razorpay'
  },
  paymentId: {
    type: String
  },
  specialInstructions: {
    type: String,
    maxlength: [500, 'Special instructions cannot be more than 500 characters']
  },
  cancellationReason: {
    type: String,
    maxlength: [200, 'Cancellation reason cannot be more than 200 characters']
  },
  cancelledBy: {
    type: String,
    enum: ['user', 'provider', 'admin']
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: {
    type: String,
    maxlength: [500, 'Review cannot be more than 500 characters']
  },
  reviewDate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create indexes for better query performance
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ provider: 1, createdAt: -1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ scheduledDate: 1 });

// Update timestamp on save
bookingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for total amount
bookingSchema.virtual('totalAmount').get(function() {
  return this.price * this.duration;
});

// Ensure virtual fields are serialized
bookingSchema.set('toJSON', { virtuals: true });
bookingSchema.set('toObject', { virtuals: true });

// Static method to get user bookings
bookingSchema.statics.getUserBookings = function(userId, status = null) {
  const query = { user: userId };
  if (status) query.status = status;
  
  return this.find(query)
    .populate('provider', 'name email phone')
    .populate('service', 'name description category price')
    .sort({ createdAt: -1 });
};

// Static method to get provider bookings
bookingSchema.statics.getProviderBookings = function(providerId, status = null) {
  const query = { provider: providerId };
  if (status) query.status = status;
  
  return this.find(query)
    .populate('user', 'name email phone')
    .populate('service', 'name description category price')
    .sort({ createdAt: -1 });
};

// Static method to get bookings by date range
bookingSchema.statics.getBookingsByDateRange = function(startDate, endDate, providerId = null) {
  const query = {
    scheduledDate: {
      $gte: startDate,
      $lte: endDate
    }
  };
  
  if (providerId) query.provider = providerId;
  
  return this.find(query)
    .populate('user', 'name email phone')
    .populate('provider', 'name email phone')
    .populate('service', 'name description category')
    .sort({ scheduledDate: 1 });
};

// Instance method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const bookingDate = new Date(this.scheduledDate);
  const hoursDifference = (bookingDate - now) / (1000 * 60 * 60);
  
  // Can cancel if more than 2 hours before scheduled time
  return hoursDifference > 2 && ['pending', 'confirmed'].includes(this.status);
};

// Instance method to calculate refund amount
bookingSchema.methods.calculateRefundAmount = function() {
  if (this.paymentStatus !== 'paid') return 0;
  
  const now = new Date();
  const bookingDate = new Date(this.scheduledDate);
  const hoursDifference = (bookingDate - now) / (1000 * 60 * 60);
  
  // Full refund if cancelled more than 24 hours before
  if (hoursDifference > 24) {
    return this.totalAmount;
  }
  // 50% refund if cancelled between 2-24 hours before
  else if (hoursDifference > 2) {
    return this.totalAmount * 0.5;
  }
  // No refund if cancelled less than 2 hours before
  else {
    return 0;
  }
};

module.exports = mongoose.model('Booking', bookingSchema); 