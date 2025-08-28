const mongoose = require('mongoose');
const Service = require('./models/Service');
const User = require('./models/User');
require('dotenv').config();

const sampleServices = [
  {
    name: 'Professional House Cleaning',
    description: 'Complete home cleaning service including kitchen, bathroom, living areas, and bedrooms. Eco-friendly products used.',
    category: 'cleaning',
    price: 800,
    priceType: 'fixed',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139], // Delhi coordinates
      address: {
        street: '123 Main Street',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110001'
      }
    },
    availability: {
      monday: { start: '09:00', end: '18:00', available: true },
      tuesday: { start: '09:00', end: '18:00', available: true },
      wednesday: { start: '09:00', end: '18:00', available: true },
      thursday: { start: '09:00', end: '18:00', available: true },
      friday: { start: '09:00', end: '18:00', available: true },
      saturday: { start: '09:00', end: '16:00', available: true },
      sunday: { start: '10:00', end: '14:00', available: true }
    },
    rating: 4.5,
    totalReviews: 12,
    tags: ['cleaning', 'housekeeping', 'eco-friendly']
  },
  {
    name: 'Expert Plumbing Services',
    description: 'Professional plumbing services for repairs, installations, and maintenance. 24/7 emergency services available.',
    category: 'plumbing',
    price: 500,
    priceType: 'hourly',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: '456 Oak Avenue',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110002'
      }
    },
    availability: {
      monday: { start: '08:00', end: '20:00', available: true },
      tuesday: { start: '08:00', end: '20:00', available: true },
      wednesday: { start: '08:00', end: '20:00', available: true },
      thursday: { start: '08:00', end: '20:00', available: true },
      friday: { start: '08:00', end: '20:00', available: true },
      saturday: { start: '08:00', end: '18:00', available: true },
      sunday: { start: '09:00', end: '16:00', available: true }
    },
    rating: 4.8,
    totalReviews: 25,
    tags: ['plumbing', 'repairs', 'emergency']
  },
  {
    name: 'Electrical Installation & Repair',
    description: 'Licensed electrician for all electrical work including wiring, installations, repairs, and safety inspections.',
    category: 'electrical',
    price: 600,
    priceType: 'hourly',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: '789 Pine Street',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110003'
      }
    },
    availability: {
      monday: { start: '08:00', end: '18:00', available: true },
      tuesday: { start: '08:00', end: '18:00', available: true },
      wednesday: { start: '08:00', end: '18:00', available: true },
      thursday: { start: '08:00', end: '18:00', available: true },
      friday: { start: '08:00', end: '18:00', available: true },
      saturday: { start: '09:00', end: '16:00', available: true },
      sunday: { start: '10:00', end: '14:00', available: true }
    },
    rating: 4.7,
    totalReviews: 18,
    tags: ['electrical', 'wiring', 'installation']
  },
  {
    name: 'Professional Painting Services',
    description: 'Interior and exterior painting services with premium quality paints. Free consultation and color selection assistance.',
    category: 'painting',
    price: 1200,
    priceType: 'fixed',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: '321 Elm Street',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110004'
      }
    },
    availability: {
      monday: { start: '07:00', end: '17:00', available: true },
      tuesday: { start: '07:00', end: '17:00', available: true },
      wednesday: { start: '07:00', end: '17:00', available: true },
      thursday: { start: '07:00', end: '17:00', available: true },
      friday: { start: '07:00', end: '17:00', available: true },
      saturday: { start: '08:00', end: '16:00', available: true },
      sunday: { start: '09:00', end: '15:00', available: true }
    },
    rating: 4.6,
    totalReviews: 15,
    tags: ['painting', 'interior', 'exterior']
  },
  {
    name: 'Washing Machine Repair',
    description: 'Professional repair and maintenance for all brands of washing machines.',
    category: 'other',
    price: 600,
    priceType: 'fixed',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: '45 Laundry Street',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110006'
      }
    },
    availability: {
      monday: { start: '08:00', end: '18:00', available: true },
      tuesday: { start: '08:00', end: '18:00', available: true },
      wednesday: { start: '08:00', end: '18:00', available: true },
      thursday: { start: '08:00', end: '18:00', available: true },
      friday: { start: '08:00', end: '18:00', available: true },
      saturday: { start: '09:00', end: '15:00', available: true },
      sunday: { start: '10:00', end: '14:00', available: true }
    },
    rating: 4.7,
    totalReviews: 8,
    tags: ['washing machine', 'repair', 'appliance']
  },
  {
    name: 'Sofa Cleaning',
    description: 'Deep cleaning and stain removal for all types of sofas and upholstery.',
    category: 'cleaning',
    price: 900,
    priceType: 'fixed',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: '22 Comfort Avenue',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110007'
      }
    },
    availability: {
      monday: { start: '10:00', end: '17:00', available: true },
      tuesday: { start: '10:00', end: '17:00', available: true },
      wednesday: { start: '10:00', end: '17:00', available: true },
      thursday: { start: '10:00', end: '17:00', available: true },
      friday: { start: '10:00', end: '17:00', available: true },
      saturday: { start: '11:00', end: '15:00', available: true },
      sunday: { start: '11:00', end: '14:00', available: true }
    },
    rating: 4.6,
    totalReviews: 12,
    tags: ['sofa', 'cleaning', 'upholstery']
  },
  {
    name: 'Home Painting',
    description: 'Interior and exterior painting services with premium quality paints.',
    category: 'painting',
    price: 1500,
    priceType: 'fixed',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: '88 Color Lane',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110008'
      }
    },
    availability: {
      monday: { start: '09:00', end: '18:00', available: true },
      tuesday: { start: '09:00', end: '18:00', available: true },
      wednesday: { start: '09:00', end: '18:00', available: true },
      thursday: { start: '09:00', end: '18:00', available: true },
      friday: { start: '09:00', end: '18:00', available: true },
      saturday: { start: '10:00', end: '16:00', available: true },
      sunday: { start: '10:00', end: '14:00', available: true }
    },
    rating: 4.8,
    totalReviews: 20,
    tags: ['painting', 'home', 'interior', 'exterior']
  },
  {
    name: 'Gardening & Lawn Care',
    description: 'Expert gardening, landscaping, and lawn maintenance services.',
    category: 'gardening',
    price: 500,
    priceType: 'hourly',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: '12 Green Park',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110009'
      }
    },
    availability: {
      monday: { start: '07:00', end: '12:00', available: true },
      tuesday: { start: '07:00', end: '12:00', available: true },
      wednesday: { start: '07:00', end: '12:00', available: true },
      thursday: { start: '07:00', end: '12:00', available: true },
      friday: { start: '07:00', end: '12:00', available: true },
      saturday: { start: '08:00', end: '13:00', available: true },
      sunday: { start: '08:00', end: '12:00', available: true }
    },
    rating: 4.5,
    totalReviews: 15,
    tags: ['gardening', 'lawn', 'landscaping']
  },
  {
    name: 'Personal Fitness Training',
    description: 'Certified personal trainers for home and online fitness sessions.',
    category: 'healthcare',
    price: 800,
    priceType: 'hourly',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: '55 Fit Street',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110010'
      }
    },
    availability: {
      monday: { start: '06:00', end: '10:00', available: true },
      tuesday: { start: '06:00', end: '10:00', available: true },
      wednesday: { start: '06:00', end: '10:00', available: true },
      thursday: { start: '06:00', end: '10:00', available: true },
      friday: { start: '06:00', end: '10:00', available: true },
      saturday: { start: '07:00', end: '11:00', available: true },
      sunday: { start: '07:00', end: '11:00', available: true }
    },
    rating: 4.9,
    totalReviews: 18,
    tags: ['fitness', 'personal trainer', 'health']
  }
];

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hyperlocal_marketplace');
    console.log('Connected to MongoDB');

    // Clear existing services
    await Service.deleteMany({});
    console.log('Cleared existing services');

    // Create a sample provider user if it doesn't exist
    let provider = await User.findOne({ email: 'provider@example.com' });
    if (!provider) {
      provider = await User.create({
        name: 'John Provider',
        email: 'provider@example.com',
        phone: '9876543210',
        password: 'password123',
        role: 'provider',
        address: {
          street: '123 Provider Street',
          city: 'Delhi',
          state: 'Delhi',
          zipCode: '110001'
        }
      });
      console.log('Created sample provider user');
    }

    // Add provider ID to services
    const servicesWithProvider = sampleServices.map(service => ({
      ...service,
      provider: provider._id
    }));

    // Insert sample services
    await Service.insertMany(servicesWithProvider);
    console.log('Sample services created successfully');

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Run the seed function
seedData(); 