# MediCore Clinic - React Frontend

This is the React-based frontend for the MediCore Clinic Management System, converted from the original HTML/CSS implementation.

## 🚀 Features

- **Modern React Architecture**: Built with React 18 and Vite for fast development
- **Authentication System**: Login and Registration with JWT token management
- **Protected Routes**: Secure dashboard access with authentication checks
- **Responsive Design**: Mobile-friendly UI that works on all devices
- **Dashboard**: Complete admin dashboard with overview, statistics, and management modules
- **API Integration**: Fully integrated with the backend REST API using Axios

## 📁 Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable React components
│   │   ├── common/      # Common components (Header, Footer, etc.)
│   │   └── dashboard/   # Dashboard-specific components
│   ├── context/         # React Context (Auth)
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Page components
│   │   ├── Home.jsx     # Landing page
│   │   ├── Login.jsx    # Login page
│   │   ├── Register.jsx # Registration page
│   │   └── Dashboard.jsx# Admin dashboard
│   ├── services/        # API services
│   │   └── api.js       # Axios API client
│   ├── styles/          # CSS files
│   │   ├── global.css   # Global styles
│   │   └── ...          # Component-specific styles
│   ├── utils/           # Utility functions
│   ├── App.jsx          # Main App component
│   └── main.jsx         # Entry point
├── index.html           # HTML template
├── package.json         # Dependencies
└── vite.config.js       # Vite configuration
```

## 🛠️ Installation

1. **Install Dependencies**:
```bash
cd frontend
npm install
```

2. **Environment Setup**:
Make sure your backend server is running on `http://localhost:5000`

3. **Start Development Server**:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 📦 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## 🔑 Authentication

The app uses JWT tokens for authentication:
- Tokens are stored in localStorage
- Protected routes redirect to login if not authenticated
- Axios interceptor automatically adds auth headers
- Admin-only access for dashboard

## 🎨 Styling

- Pure CSS with modular approach
- CSS files co-located with components
- Global styles in `src/styles/global.css`
- Gradient backgrounds and modern UI design
- Responsive breakpoints for mobile, tablet, and desktop

## 🌐 API Integration

The frontend connects to the backend API through the `api.js` service:
- Base URL: `http://localhost:5000/api`
- Automatic token management
- Error handling and response interceptors
- Support for all CRUD operations

## 📱 Pages

1. **Home** (`/`) - Landing page with services and testimonials
2. **Login** (`/login`) - Admin login page
3. **Register** (`/register`) - Patient registration page
4. **Dashboard** (`/dashboard`) - Protected admin dashboard with:
   - Overview with statistics
   - Patient management
   - Doctor management
   - Appointment management
   - Financial management
   - Reports and analytics

## 🔄 Conversion from HTML/CSS

This React app is a complete conversion of the original HTML/CSS frontend with:
- ✅ All UI components converted to React
- ✅ State management with React hooks
- ✅ Routing with React Router
- ✅ Authentication context provider
- ✅ Same visual design and functionality
- ✅ Improved code organization and maintainability

## 🚧 Development Notes

- The dashboard is a simplified version - extend it with more features as needed
- Add more dashboard modules by creating new components
- Customize styles in component-specific CSS files
- API calls are centralized in `services/api.js`

## 📝 Next Steps

To extend the dashboard functionality:
1. Create detailed management components for each module
2. Add data tables with sorting and filtering
3. Implement forms for creating/editing records
4. Add charts and visualizations for reports
5. Include modal dialogs for actions
6. Add search and pagination

## 🤝 Backend Integration

Ensure the backend server is running:
```bash
cd backend
npm start
```

The backend should be available at `http://localhost:5000`

## 📄 License

Part of the MediCore Clinic Management System
