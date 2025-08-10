import { useState } from 'react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormData({ name: '', email: '', message: '' });
      
      // Reset success message after 5 seconds
      setTimeout(() => setSubmitSuccess(false), 5000);
    }, 1500);
  };

  return (
    <div style={{ 
      maxWidth: "1200px", 
      margin: "0 auto", 
      padding: "2rem 1rem",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "3rem"
    }}>
      <div>
        <h1 style={{ 
          fontSize: "2.5rem", 
          fontWeight: 700, 
          marginBottom: "1.5rem",
          background: "linear-gradient(90deg, #facc15, #00d8ff)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent"
        }}>
          Contact Us
        </h1>
        
        <p style={{ 
          fontSize: "1.1rem", 
          lineHeight: 1.6, 
          marginBottom: "2.5rem",
          color: "#c9d1d9"
        }}>
          Have questions about our courses? Our team is here to help! Reach out to us using the contact form or visit our office during business hours.
        </p>
        
        <div style={{ 
          backgroundColor: "#161b22", 
          padding: "2rem", 
          borderRadius: "12px",
          border: "1px solid #30363d",
          marginBottom: "2.5rem"
        }}>
          <h2 style={{ 
            fontSize: "1.5rem", 
            fontWeight: 600, 
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem"
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 4H4C2.9 4 2.01 4.9 2.01 6L2 18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4ZM20 8L12 13L4 8V6L12 11L20 6V8Z" fill="#facc15"/>
            </svg>
            Contact Information
          </h2>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div>
              <h3 style={{ 
                fontSize: "1rem", 
                fontWeight: 600, 
                color: "#8b949e",
                marginBottom: "0.5rem"
              }}>
                Email Address
              </h3>
              <p style={{ fontSize: "1.1rem" }}>support@studynotion.com</p>
            </div>
            
            <div>
              <h3 style={{ 
                fontSize: "1rem", 
                fontWeight: 600, 
                color: "#8b949e",
                marginBottom: "0.5rem"
              }}>
                Phone Number
              </h3>
              <p style={{ fontSize: "1.1rem" }}>+1 (555) 123-4567</p>
            </div>
            
            <div>
              <h3 style={{ 
                fontSize: "1rem", 
                fontWeight: 600, 
                color: "#8b949e",
                marginBottom: "0.5rem"
              }}>
                Office Hours
              </h3>
              <p style={{ fontSize: "1.1rem" }}>Mon-Fri: 9am - 6pm</p>
              <p style={{ fontSize: "1.1rem" }}>Sat: 10am - 4pm</p>
            </div>
            
            <div>
              <h3 style={{ 
                fontSize: "1rem", 
                fontWeight: 600, 
                color: "#8b949e",
                marginBottom: "0.5rem"
              }}>
                Social Media
              </h3>
              <div style={{ display: "flex", gap: "1rem" }}>
                <a href="#" style={{ 
                  width: "36px", 
                  height: "36px", 
                  borderRadius: "50%", 
                  backgroundColor: "#0d1117",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease"
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22 12C22 6.477 17.523 2 12 2C6.477 2 2 6.477 2 12C2 16.991 5.657 21.128 10.438 21.879V14.89H7.898V12H10.438V9.797C10.438 7.291 11.93 5.907 14.215 5.907C15.309 5.907 16.453 6.102 16.453 6.102V8.562H15.193C13.95 8.562 13.563 9.333 13.563 10.124V12H16.336L15.893 14.89H13.563V21.879C18.343 21.129 22 16.99 22 12Z" fill="#8b949e"/>
                  </svg>
                </a>
                <a href="#" style={{ 
                  width: "36px", 
                  height: "36px", 
                  borderRadius: "50%", 
                  backgroundColor: "#0d1117",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease"
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.477 2 2 6.477 2 12C2 16.991 5.657 21.128 10.438 21.879V14.89H7.898V12H10.438V9.797C10.438 7.291 11.93 5.907 14.215 5.907C15.309 5.907 16.453 6.102 16.453 6.102V8.562H15.193C13.95 8.562 13.563 9.333 13.563 10.124V12H16.336L15.893 14.89H13.563V21.879C18.343 21.129 22 16.99 22 12C22 6.477 17.523 2 12 2Z" fill="#8b949e"/>
                  </svg>
                </a>
                <a href="#" style={{ 
                  width: "36px", 
                  height: "36px", 
                  borderRadius: "50%", 
                  backgroundColor: "#0d1117",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease"
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23.954 4.569C23.69 3.419 22.792 2.521 21.642 2.257C19.875 1.858 12.015 1.858 12.015 1.858C12.015 1.858 4.154 1.858 2.388 2.257C1.239 2.521 0.341 3.419 0.077 4.569C-0.321 6.335 -0.321 11.997 0.077 13.763C0.341 14.913 1.239 15.811 2.388 16.075C4.154 16.474 12.015 16.474 12.015 16.474C12.015 16.474 19.875 16.474 21.642 16.075C22.792 15.811 23.69 14.913 23.954 13.763C24.354 11.997 24.354 6.335 23.954 4.569ZM9.615 13.025V7.303L16.003 10.166L9.615 13.025Z" fill="#8b949e"/>
                  </svg>
                </a>
                <a href="#" style={{ 
                  width: "36px", 
                  height: "36px", 
                  borderRadius: "50%", 
                  backgroundColor: "#0d1117",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease"
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.46 6C21.69 6.35 20.86 6.58 20 6.69C20.88 6.16 21.56 5.32 21.88 4.31C21.05 4.81 20.13 5.16 19.16 5.36C18.37 4.5 17.26 4 16 4C13.65 4 11.73 5.92 11.73 8.29C11.73 8.63 11.77 8.96 11.84 9.27C8.28 9.09 5.11 7.38 3 4.79C2.63 5.42 2.42 6.16 2.42 6.94C2.42 8.43 3.17 9.75 4.33 10.5C3.62 10.5 2.96 10.3 2.38 10V10.03C2.38 12.11 3.86 13.85 5.82 14.24C5.46 14.34 5.08 14.39 4.69 14.39C4.42 14.39 4.15 14.36 3.89 14.31C4.43 16 6 17.26 7.89 17.29C6.43 18.45 4.58 19.13 2.56 19.13C2.22 19.13 1.88 19.11 1.54 19.07C3.44 20.29 5.7 21 8.12 21C16 21 20.33 14.46 20.33 8.79C20.33 8.6 20.33 8.42 20.32 8.23C21.16 7.63 21.88 6.87 22.46 6Z" fill="#8b949e"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
        
        <div style={{ 
          backgroundColor: "#161b22", 
          padding: "2rem", 
          borderRadius: "12px",
          border: "1px solid #30363d"
        }}>
          <h2 style={{ 
            fontSize: "1.5rem", 
            fontWeight: 600, 
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem"
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 4H4C2.9 4 2.01 4.9 2.01 6L2 18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4ZM19 18H5C4.45 18 4 17.55 4 17V8L10.94 12.34C11.59 12.75 12.41 12.75 13.06 12.34L20 8V17C20 17.55 19.55 18 19 18ZM12 11L4 6H20L12 11Z" fill="#facc15"/>
            </svg>
            Send Us a Message
          </h2>
          
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1.5rem" }}>
            <div>
              <label htmlFor="name" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                Your Name
              </label>
              <input
                id="name"
                name="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                style={{ 
                  width: "100%",
                  padding: "0.9rem", 
                  background: "#0d1117", 
                  border: "1px solid #30363d", 
                  borderRadius: "8px",
                  color: "#f0f6fc",
                  fontSize: "1rem"
                }} 
              />
            </div>
            
            <div>
              <label htmlFor="email" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                style={{ 
                  width: "100%",
                  padding: "0.9rem", 
                  background: "#0d1117", 
                  border: "1px solid #30363d", 
                  borderRadius: "8px",
                  color: "#f0f6fc",
                  fontSize: "1rem"
                }} 
              />
            </div>
            
            <div>
              <label htmlFor="message" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                Message
              </label>
              <textarea
                id="message"
                name="message"
                placeholder="Your message here..."
                rows={5}
                value={formData.message}
                onChange={handleChange}
                style={{ 
                  width: "100%",
                  padding: "0.9rem", 
                  background: "#0d1117", 
                  border: "1px solid #30363d", 
                  borderRadius: "8px",
                  color: "#f0f6fc",
                  fontSize: "1rem",
                  resize: "vertical"
                }} 
              ></textarea>
            </div>
            
            {submitSuccess && (
              <div style={{ 
                padding: "1rem", 
                backgroundColor: "rgba(0, 200, 150, 0.1)", 
                border: "1px solid #00c896",
                borderRadius: "8px",
                color: "#00c896"
              }}>
                Thank you for your message! We'll get back to you soon.
              </div>
            )}
            
            <button 
              className="btn btn-accent" 
              style={{ 
                width: "100%", 
                padding: "0.9rem",
                fontSize: "1.1rem",
                fontWeight: 600,
                opacity: isSubmitting ? 0.7 : 1,
                cursor: isSubmitting ? 'not-allowed' : 'pointer'
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                  <svg 
                    width="20" 
                    height="20" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                    className="animate-spin"
                    style={{ animation: "spin 1s linear infinite" }}
                  >
                    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 4"/>
                  </svg>
                  Sending...
                </span>
              ) : (
                "Send Message"
              )}
            </button>
          </form>
        </div>
      </div>
      
      <div style={{ 
        position: "relative",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
        height: "calc(100% - 2rem)",
        marginTop: "2rem"
      }}>
        <div style={{ 
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "1.5rem",
          background: "linear-gradient(180deg, rgba(13,17,23,0.8) 0%, rgba(13,17,23,0) 100%)",
          zIndex: 10,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <h2 style={{ 
            fontSize: "1.5rem", 
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "0.75rem"
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z" fill="#facc15"/>
            </svg>
            Our Location
          </h2>
          
          <div style={{ 
            backgroundColor: "#0d1117", 
            padding: "0.5rem 1rem", 
            borderRadius: "30px",
            fontSize: "0.9rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z" fill="#facc15"/>
            </svg>
            Brooklyn, NY
          </div>
        </div>
        
        {/* Google Map iframe */}
        <iframe
          title="StudyNotion Location"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3024.548572110223!2d-73.98850052437422!3d40.70225097138917!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25a33d27cb08d%3A0x2aed8d218b1fa7a9!2sBrooklyn%20Bridge!5e0!3m2!1sen!2sus!4v1689876458879!5m2!1sen!2sus"
          width="100%"
          height="100%"
          style={{ border: 0, minHeight: "700px" }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
        
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "1.5rem",
          background: "linear-gradient(0deg, rgba(13,17,23,0.9) 0%, rgba(13,17,23,0) 100%)",
          zIndex: 10,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end"
        }}>
          <div>
            <h3 style={{ 
              fontSize: "1.1rem", 
              fontWeight: 600,
              marginBottom: "0.5rem"
            }}>
              StudyNotion Headquarters
            </h3>
            <p style={{ 
              fontSize: "1rem", 
              color: "#8b949e",
              maxWidth: "300px"
            }}>
              123 Learning Street, Brooklyn, NY 11201, United States
            </p>
          </div>
          
          <a 
            href="https://www.google.com/maps/place/Brooklyn+Bridge/@40.702251,-73.9885006,15z/data=!4m6!3m5!1s0x89c25a33d27cb08d:0x2aed8d218b1fa7a9!8m2!3d40.706085!4d-73.9968647!16zL20vMDNfbG4?entry=ttu" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ 
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.7rem 1.2rem",
              backgroundColor: "#0d1117",
              border: "1px solid #30363d",
              borderRadius: "8px",
              color: "#f0f6fc",
              textDecoration: "none",
              fontSize: "0.9rem",
              fontWeight: 500
            }}
          >
            Get Directions
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}