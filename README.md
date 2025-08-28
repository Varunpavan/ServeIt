# Hyperlocal Service Marketplace (Urban Company Clone)

A full-stack web application for booking local service professionals with real-time tracking, ratings, and secure payments.

## 🚀 Features

- **JWT Authentication** with role-based access (User, Provider, Admin)
- **Bcrypt Password Hashing** for secure password storage
- **React Frontend** with modern UI components
- **Authentication UI** (Login/Register forms)
- **Homepage** with service listings and hero section
- **Responsive Design** with mobile-first approach
- Service APIs (List, Book, Manage Appointments)
- API Integration with frontend
- Booking forms and payment page
- Service search and filtering
- Booking status management (Scheduled, Completed, Cancelled)
- Booking history dashboard
- Ratings & reviews system
- Payment gateway integration (Razorpay/Stripe)
- Admin dashboard
- API cleanup and testing
- Final responsive UI polish

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Bcrypt** for password hashing
- **Express Validator** for input validation
- **CORS** for cross-origin requests
- **Helmet** for security headers

### Frontend
- **React.js** with functional components and hooks
- **React Router** for navigation
- **Axios** for API communication
- **React Hot Toast** for notifications
- **Lucide React** for icons
- **Custom CSS** with utility classes

## 📁 Project Structure

```
Project_1/
├── server/                 # Backend Node.js application
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── server.js          # Main server file
│   └── package.json       # Backend dependencies
├── client/                # Frontend React application
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── App.js         # Main app component
│   │   └── index.js       # Entry point
│   └── package.json       # Frontend dependencies
└── README.md              # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Project_1
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install backend dependencies
   cd server
   npm install
   
   # Install frontend dependencies
   cd ../client
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Copy environment example
   cd ../server
   cp env.example .env
   ```

   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/hyperlocal_marketplace
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=7d
   ```

4. **Start the application**
   ```bash
   # From root directory
   npm run dev
   ```

   This will start both backend (port 5000) and frontend (port 3000) concurrently.

### Alternative: Run separately

```bash
# Backend only
cd server
npm run dev

# Frontend only (in new terminal)
cd client
npm start
```

## 📱 Available Scripts

### Root Directory
- `npm run dev` - Start both backend and frontend
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run install-all` - Install all dependencies

### Backend (server/)
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server

### Frontend (client/)
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## 🔐 Authentication

The application uses JWT tokens for authentication with three user roles:

- **User**: Can book services and manage their bookings
- **Provider**: Can offer services and manage their schedule
- **Admin**: Can manage all users, providers, and bookings

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

#### Protected Routes
All routes except authentication require a valid JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## 🎨 UI Components

The application uses a custom CSS framework with utility classes similar to Tailwind CSS:

- **Cards**: `.card` for content containers
- **Buttons**: `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-outline`
- **Forms**: `.form-group`, `.form-label`, `.form-input`
- **Layout**: `.container`, `.flex`, `.grid`
- **Spacing**: `.p-4`, `.m-4`, `.gap-4`
- **Colors**: `.text-primary`, `.text-gray`, `.text-red`, `.text-green`

## 🧪 Testing

```bash
# Backend tests (to be implemented)
cd server
npm test
```

## 📦 Deployment

### Backend Deployment
1. Set environment variables
2. Build the application
3. Deploy to your preferred platform (Heroku, AWS, etc.)

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy the `build` folder to your hosting service

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please open an issue in the repository.

---

**Note**: This is a learning project to understand hyperlocal service logistics and provider-user management. The application is designed to be scalable and can be extended with additional features like real-time tracking, push notifications, and advanced analytics. 