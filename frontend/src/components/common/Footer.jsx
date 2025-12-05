import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <div className="logo-icon">
                <i className="fas fa-stethoscope"></i>
              </div>
              <h3>MediCore Clinic</h3>
            </div>
            <p className="footer-description">
              Providing exceptional healthcare services with modern facilities and expert medical professionals.
            </p>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><a href="#about">About Us</a></li>
              <li><a href="#services">Services</a></li>
              <li><a href="/appointment">Book Appointment</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Services</h4>
            <ul className="footer-links">
              <li>General Medicine</li>
              <li>Cardiology</li>
              <li>Emergency Care</li>
              <li>Preventive Care</li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Contact Info</h4>
            <div className="contact">
              <div className="contact-item">
                <i className="fas fa-phone"></i>
                <span>+92 51-2818106</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-envelope"></i>
                <span>info@drasim.unicress.com</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-map-marker-alt"></i>
                <span>office no:14 F-8 Markaz Islamabad</span>
              </div>
              <div className="map-card">
                <div className="map-container">
                  <iframe 
                    src="https://maps.google.com/maps?q=F-8%20Markaz%20Islamabad&t=&z=13&ie=UTF8&iwloc=&output=embed" 
                    width="100%" 
                    height="100" 
                    frameBorder="0" 
                    style={{border:0, marginTop: '20px'}} 
                    allowFullScreen
                    title="Location Map"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2025 MediCore Clinic. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
