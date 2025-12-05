import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="container">
        <div className="nav-wrapper">
          <Link to="/" className="logo" onClick={handleNavClick}>
            <div className="logo-icon">
              <i className="fas fa-stethoscope" style={{color:"green"}}></i>
            </div>
            <div className="logo-text">
              <h1>MediCore Clinic</h1>
              <p>Advanced Healthcare</p>
            </div>
          </Link>

          <nav className={`nav-menu ${mobileMenuOpen ? 'nav-menu-open' : ''}`}>
            <Link to="/" className="nav-link" onClick={handleNavClick}>Home</Link>
            <a href="#about" className="nav-link" onClick={handleNavClick}>About</a>
            <a href="#services" className="nav-link" onClick={handleNavClick}>Services</a>
            <Link to="/contact" className="nav-link" onClick={handleNavClick}>Contact</Link>
          </nav>

          <div className={`header-actions ${mobileMenuOpen ? 'header-actions-open' : ''}`}>
            <div className="contact-info">
              <div className="contact-item">
                <i className="fas fa-phone"></i>
                <span >+92 51-2818106</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-envelope"></i>
                <span>info@drasim.unicress.com</span>
              </div>
            </div>
            {isAuthenticated ? (
              <div className="auth-buttons">
                <Link to="/dashboard" className="btn btn-outline" onClick={handleNavClick}>
                  Dashboard
                </Link>
                <button className="btn btn-primary" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="btn btn-primary" onClick={handleNavClick}>
                   Login
                </Link>
              </div>
            )}
          </div>

          <button 
            className="mobile-menu-toggle" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>
      </div>
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setMobileMenuOpen(false)}></div>
      )}
    </header>
  );
};

export default Header;
