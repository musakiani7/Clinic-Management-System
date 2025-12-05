# MediCore Clinic React Frontend - Project Structure

## Complete File Tree

```
frontend/
│
├── public/                          # Static assets
│   └── (add your images here)
│
├── src/                             # Source code
│   │
│   ├── components/                  # React components
│   │   ├── common/                  # Reusable common components
│   │   │   ├── Header.jsx           # Navigation header
│   │   │   ├── Header.css
│   │   │   ├── Footer.jsx           # Footer with contact info
│   │   │   ├── Footer.css
│   │   │   └── ProtectedRoute.jsx   # Route protection HOC
│   │   │
│   │   └── dashboard/               # Dashboard-specific components
│   │       └── (add dashboard components here)
│   │
│   ├── context/                     # React Context providers
│   │   └── AuthContext.jsx          # Authentication state management
│   │
│   ├── hooks/                       # Custom React hooks
│   │   └── (add custom hooks here)
│   │
│   ├── pages/                       # Page components
│   │   ├── Home.jsx                 # Landing page
│   │   ├── Home.css
│   │   ├── Login.jsx                # Login page
│   │   ├── Register.jsx             # Registration page
│   │   ├── Auth.css                 # Shared auth styles
│   │   ├── Appointment.jsx          # Appointment booking
│   │   ├── Appointment.css
│   │   ├── Dashboard.jsx            # Admin dashboard
│   │   └── Dashboard.css
│   │
│   ├── services/                    # API and external services
│   │   └── api.js                   # Axios API client
│   │
│   ├── styles/                      # Global styles
│   │   └── global.css               # Global CSS styles
│   │
│   ├── utils/                       # Utility functions
│   │   └── (add utility functions here)
│   │
│   ├── App.jsx                      # Main app component with routing
│   └── main.jsx                     # Application entry point
│
├── .gitignore                       # Git ignore rules
├── index.html                       # HTML template
├── package.json                     # Dependencies and scripts
├── vite.config.js                   # Vite configuration
├── README.md                        # Project documentation
├── SETUP_GUIDE.md                   # Detailed setup instructions
├── CONVERSION_SUMMARY.md            # Conversion details
└── start.ps1                        # Quick start script
```

## 📁 Directory Purposes

### `/src/components/`
Contains all React components organized by type:
- **common/**: Reusable components used across pages (Header, Footer, etc.)
- **dashboard/**: Components specific to the dashboard module

### `/src/context/`
React Context providers for global state management:
- **AuthContext.jsx**: Manages authentication state, login, logout, user data

### `/src/hooks/`
Custom React hooks for shared logic
- Add custom hooks like useApi, useForm, etc.

### `/src/pages/`
Top-level page components:
- Each page represents a route in the application
- Co-located CSS files for page-specific styles

### `/src/services/`
External service integrations:
- **api.js**: Centralized API client with Axios
- Handles all HTTP requests to backend

### `/src/styles/`
Global stylesheets:
- **global.css**: Base styles, resets, utility classes
- Imported once in App.jsx

### `/src/utils/`
Helper functions and utilities:
- Date formatters
- Validation functions
- Constants
- Helper methods

## 🗺️ Component Hierarchy

```
App.jsx
├── AuthProvider (context)
│   └── Router
│       ├── Home
│       │   ├── Header
│       │   ├── Hero Section
│       │   ├── Stats Section
│       │   ├── Services Section
│       │   ├── Testimonials Section
│       │   └── Footer
│       │
│       ├── Login
│       │   └── Auth Form
│       │
│       ├── Register
│       │   └── Registration Form
│       │
│       ├── Appointment
│       │   └── Multi-step Form
│       │
│       └── Dashboard (Protected)
│           ├── Sidebar
│           ├── Header
│           └── Content Sections
```

## 📦 Dependencies Structure

### Production Dependencies
```json
{
  "react": "^18.2.0",              // UI library
  "react-dom": "^18.2.0",           // DOM rendering
  "react-router-dom": "^6.21.1",    // Routing
  "axios": "^1.6.5",                // HTTP client
  "jspdf": "^2.5.1",                // PDF generation
  "jspdf-autotable": "^3.8.2"       // PDF tables
}
```

### Development Dependencies
```json
{
  "@vitejs/plugin-react": "^4.2.1", // Vite React plugin
  "vite": "^5.0.8"                   // Build tool
}
```

## 🎨 Styling Architecture

### Global Styles (global.css)
- CSS reset
- Base typography
- Utility classes
- Common animations
- Responsive utilities

### Component Styles
Each component has its own CSS file:
- Scoped to component
- BEM-like naming
- Modular and maintainable

### Style Organization
```
.component-name {           // Component root
  .element-name {           // Child element
    .modifier-name {        // Variant/state
    }
  }
}
```

## 🔄 Data Flow

```
User Action
    ↓
Component Event Handler
    ↓
API Service Call (services/api.js)
    ↓
Axios Request (with interceptors)
    ↓
Backend API
    ↓
Response Processing
    ↓
State Update (useState/Context)
    ↓
Component Re-render
    ↓
UI Update
```

## 🛣️ Routing Structure

```javascript
/                    → Home (public)
/login               → Login (public)
/register            → Register (public)
/appointment         → Appointment (public)
/dashboard           → Dashboard (protected)
  /dashboard/*       → Dashboard sub-routes (protected)
```

## 🔐 Authentication Flow

```
1. User submits login form
2. API call to /api/auth/login
3. Receive JWT token
4. Store token in localStorage
5. Update AuthContext state
6. Redirect to dashboard
7. Protected routes check auth state
8. API calls include token in headers
```

## 📱 Responsive Breakpoints

```css
/* Mobile First Approach */
Default:          < 480px   (Mobile)
Small:            480px+    (Large mobile)
Medium:           768px+    (Tablet)
Large:            1024px+   (Desktop)
Extra Large:      1280px+   (Large desktop)
```

## 🚀 Build Process

### Development
```
Vite Dev Server
    ↓
Hot Module Replacement
    ↓
Fast Refresh
    ↓
Instant Updates
```

### Production
```
npm run build
    ↓
Vite Build
    ↓
Code Splitting
    ↓
Minification
    ↓
Asset Optimization
    ↓
Output to /dist
```

## 📝 Naming Conventions

### Files
- Components: PascalCase (Header.jsx)
- Styles: PascalCase (Header.css)
- Utilities: camelCase (formatDate.js)
- Constants: UPPER_SNAKE_CASE (API_CONSTANTS.js)

### Variables
- Components: PascalCase (MyComponent)
- Functions: camelCase (handleClick)
- Constants: UPPER_SNAKE_CASE (API_BASE_URL)
- CSS classes: kebab-case (nav-link)

## 🎯 Best Practices

1. **Component Organization**
   - One component per file
   - Co-locate styles with components
   - Keep components small and focused

2. **State Management**
   - Use Context for global state
   - Use useState for local state
   - Lift state up when needed

3. **Code Quality**
   - Use PropTypes or TypeScript
   - Write meaningful comments
   - Follow ESLint rules

4. **Performance**
   - Lazy load routes
   - Memoize expensive calculations
   - Optimize re-renders

5. **Security**
   - Sanitize user input
   - Use HTTPS in production
   - Store tokens securely
   - Implement CSRF protection

---

This structure provides a scalable and maintainable foundation for the React application! 🚀
