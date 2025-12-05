import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import homeImage from '../assets/home.jpg';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const statsSectionRef = useRef(null);
  const [stats, setStats] = useState({
    totalAppointments: 1250,
    todayAppointments: 24,
    totalPatients: 1041,
    expertDoctors: 12
  });
  const lastScrollY = useRef(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    // Generate random number within a range
    const getRandomNumber = (min, max) => {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    // Update stats with random numbers
    const updateStats = () => {
      setStats({
        totalAppointments: getRandomNumber(200, 500),
        todayAppointments: getRandomNumber(15, 50),
        totalPatients: getRandomNumber(50, 200),
        expertDoctors: getRandomNumber(5, 15)
      });
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const statsSection = statsSectionRef.current;

      if (!statsSection) return;

      const sectionTop = statsSection.offsetTop;
      const sectionHeight = statsSection.offsetHeight;
      const windowHeight = window.innerHeight;
      const scrollDirection = currentScrollY < lastScrollY.current ? 'up' : 'down';

      // Check if user is scrolling up and stats section is in view
      const isScrollingUp = scrollDirection === 'up';
      const isInView = currentScrollY + windowHeight >= sectionTop - 200 && 
                      currentScrollY <= sectionTop + sectionHeight + 200;

      if (isScrollingUp && isInView) {
        // Generate new random numbers when scrolling up into view
        if (!hasAnimated.current) {
          updateStats();
          hasAnimated.current = true;
          
          // Reset after animation completes (allow new animation after 1.5 seconds)
          setTimeout(() => {
            hasAnimated.current = false;
          }, 1500);
        }
      }

      // Reset animation flag when scrolling down and out of view
      if (scrollDirection === 'down' && currentScrollY > sectionTop + sectionHeight + 300) {
        hasAnimated.current = false;
      }

      lastScrollY.current = currentScrollY;
    };

    // Initial check on mount
    handleScroll();
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <>
      <Header />
      
      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-background"></div>
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <div className="hero-badge">
                <i className="fas fa-check-circle"></i>
                Online Appointment System Active
              </div>
              <h1 className="hero-title">
                Welcome to 
                <span className="gradient-text"> MediCore Clinic</span>
              </h1>
              <p className="hero-description">
                Experience world-class healthcare with our modern facilities, expert doctors, and patient-centered approach. Your health is our priority.
              </p>
              <div className="hero-buttons">
                <button className="btn btn-primary btn-large" onClick={() => navigate('/appointment')}>
                  Book Appointment
                  <i className="fas fa-chevron-right"></i>
                </button>
                <button className="btn btn-outline btn-large">
                  Learn More
                </button>
              </div>
              <div className="hero-stats">
                <div className="stat-item">
                  <div className="stat-number">24/7</div>
                  <div className="stat-label">Emergency Care</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">15+</div>
                  <div className="stat-label">Specialties</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">1000+</div>
                  <div className="stat-label">Happy Patients</div>
                </div>
              </div>
            </div>
            <div className="hero-image">
              <div className="image-container">
                <img src={homeImage} alt="Modern Clinic Interior" />
                <div className="image-overlay"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section" ref={statsSectionRef}>
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card stat-card-blue" style={{backgroundColor:"lightgreen"}}>
              <div className="stat-icon-wrapper">
                <i className="fas fa-calendar-alt stat-icon" style={{color:"orange"}}></i>
              </div>
              <div className="stat-content">
                <div className="stat-number animated-number">{stats.totalAppointments}</div>
                <div className="stat-title">Total Appointments</div>
                <div className="stat-description">All appointments scheduled through our system</div>
              </div>
            </div>

            <div className="stat-card stat-card-green" style={{backgroundColor:"yellowgreen",color:"white"}}>
              <div className="stat-icon-wrapper">
                <i className="fas fa-clock stat-icon" style={{color:"blue"}}></i>
              </div>
              <div className="stat-content" style={{color:"white"}}>
                <div className="stat-number animated-number">{stats.todayAppointments}</div>
                <div className="stat-title">Today's Appointments</div>
                <div className="stat-description">Appointments scheduled for today</div>
              </div>
            </div>

            <div className="stat-card stat-card-purple" style={{backgroundColor:"lightgreen"}}>
              <div className="stat-icon-wrapper">
                <i className="fas fa-users stat-icon" style={{color:"green"}}></i>
              </div>
              <div className="stat-content">
                <div className="stat-number animated-number">{stats.totalPatients}</div>
                <div className="stat-title">Total Patients</div>
                <div className="stat-description">Registered patients in our system</div>
              </div>
            </div>

            <div className="stat-card stat-card-orange" style={{backgroundColor:"yellowgreen"}}>
              <div className="stat-icon-wrapper">
                <i className="fas fa-stethoscope stat-icon" style={{color:"orange"}}></i>
              </div>
              <div className="stat-content">
                <div className="stat-number animated-number">{stats.expertDoctors}</div>
                <div className="stat-title">Expert Doctors</div>
                <div className="stat-description">Qualified medical professionals</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section" id="services">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Our Medical Services</h2>
            <p className="section-description">
              Comprehensive healthcare services delivered by our team of experienced medical professionals
            </p>
          </div>

          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">
                <i className="fas fa-heartbeat"></i>
              </div>
              <h3 className="service-title">Cardiology</h3>
              <p className="service-description">Comprehensive heart care and cardiovascular treatments</p>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <i className="fas fa-user-md"></i>
              </div>
              <h3 className="service-title">General Medicine</h3>
              <p className="service-description">Primary healthcare and preventive medicine services</p>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <i className="fas fa-ambulance"></i>
              </div>
              <h3 className="service-title">Emergency Care</h3>
              <p className="service-description">24/7 emergency medical services and urgent care</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">What Our Patients Say</h2>
            <p className="section-description">Real experiences from our valued patients</p>
          </div>

          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-info">
                  <h4 className="testimonial-name">Sarah Johnson</h4>
                  <div className="testimonial-rating">
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                  </div>
                </div>
              </div>
              <p className="testimonial-text">
                "Excellent service and very professional staff. The online booking system is so convenient!"
              </p>
            </div>

            <div className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-info">
                  <h4 className="testimonial-name">Michael Chen</h4>
                  <div className="testimonial-rating">
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                  </div>
                </div>
              </div>
              <p className="testimonial-text">
                "Dr. Smith was amazing. The clinic is modern and clean. Highly recommended!"
              </p>
            </div>

            <div className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-info">
                  <h4 className="testimonial-name">Emily Davis</h4>
                  <div className="testimonial-rating">
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                  </div>
                </div>
              </div>
              <p className="testimonial-text">
                "Great experience from booking to treatment. The staff is caring and professional."
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Home;
