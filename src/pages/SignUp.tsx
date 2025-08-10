import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function SignUp() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });
  
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    // Calculate password strength
    if (name === 'password') {
      calculatePasswordStrength(value);
    }
  };
  
  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    
    // Length check
    if (password.length >= 8) strength += 25;
    
    // Lowercase check
    if (/[a-z]/.test(password)) strength += 25;
    
    // Uppercase check
    if (/[A-Z]/.test(password)) strength += 25;
    
    // Number/special char check
    if (/[0-9!@#$%^&*]/.test(password)) strength += 25;
    
    setPasswordStrength(strength);
  };
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (passwordStrength < 75) {
      newErrors.password = 'Password is too weak';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the terms';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      // Simulate API call
      setTimeout(() => {
        console.log('Form submitted:', formData);
        setIsSubmitting(false);
        // Here you would typically redirect to dashboard or show success message
      }, 1500);
    }
  };
  
  const getPasswordStrengthColor = () => {
    if (passwordStrength >= 75) return '#00c896'; // Green
    if (passwordStrength >= 50) return '#facc15'; // Yellow
    if (passwordStrength >= 25) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  return (
    <div style={{ 
      maxWidth: "500px", 
      margin: "4rem auto", 
      padding: "2rem",
      backgroundColor: "#161b22",
      borderRadius: "12px",
      border: "1px solid #30363d",
      boxShadow: "0 10px 25px rgba(0,0,0,0.3)"
    }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.8rem", marginBottom: "0.5rem" }}>
          Join the millions learning to code with StudyNotion
        </h2>
        <p style={{ color: "#8b949e" }}>
          Start your journey today. It's free!
        </p>
      </div>
      
      <form 
        onSubmit={handleSubmit}
        style={{ display: "grid", gap: "1.5rem" }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div>
            <label htmlFor="firstName" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
              First Name
            </label>
            <input
              id="firstName"
              name="firstName"
              placeholder="John"
              value={formData.firstName}
              onChange={handleChange}
              style={{ 
                width: "100%",
                padding: "0.75rem", 
                background: "#0d1117", 
                border: errors.firstName ? "1px solid #ef4444" : "1px solid #30363d", 
                borderRadius: "6px",
                color: "#f0f6fc"
              }} 
            />
            {errors.firstName && <p style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "0.25rem" }}>{errors.firstName}</p>}
          </div>
          
          <div>
            <label htmlFor="lastName" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
              Last Name
            </label>
            <input
              id="lastName"
              name="lastName"
              placeholder="Doe"
              value={formData.lastName}
              onChange={handleChange}
              style={{ 
                width: "100%",
                padding: "0.75rem", 
                background: "#0d1117", 
                border: errors.lastName ? "1px solid #ef4444" : "1px solid #30363d", 
                borderRadius: "6px",
                color: "#f0f6fc"
              }} 
            />
            {errors.lastName && <p style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "0.25rem" }}>{errors.lastName}</p>}
          </div>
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
              padding: "0.75rem", 
              background: "#0d1117", 
              border: errors.email ? "1px solid #ef4444" : "1px solid #30363d", 
              borderRadius: "6px",
              color: "#f0f6fc"
            }} 
          />
          {errors.email && <p style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "0.25rem" }}>{errors.email}</p>}
        </div>
        
        <div>
          <label htmlFor="password" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            style={{ 
              width: "100%",
              padding: "0.75rem", 
              background: "#0d1117", 
              border: errors.password ? "1px solid #ef4444" : "1px solid #30363d", 
              borderRadius: "6px",
              color: "#f0f6fc"
            }} 
          />
          
          {/* Password strength meter */}
          {formData.password && (
            <div style={{ marginTop: "0.5rem" }}>
              <div style={{ 
                height: "6px", 
                backgroundColor: "#0d1117", 
                borderRadius: "3px",
                overflow: "hidden",
                marginBottom: "0.25rem"
              }}>
                <div style={{ 
                  width: `${passwordStrength}%`, 
                  height: "100%", 
                  backgroundColor: getPasswordStrengthColor(),
                  borderRadius: "3px",
                  transition: "width 0.3s ease"
                }}></div>
              </div>
              <div style={{ 
                display: "flex", 
                justifyContent: "space-between", 
                fontSize: "0.8rem",
                color: "#8b949e"
              }}>
                <span>Password strength</span>
                <span style={{ color: getPasswordStrengthColor() }}>
                  {passwordStrength >= 75 ? 'Strong' : 
                   passwordStrength >= 50 ? 'Medium' : 
                   passwordStrength >= 25 ? 'Weak' : 'Very weak'}
                </span>
              </div>
            </div>
          )}
          
          {errors.password && <p style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "0.25rem" }}>{errors.password}</p>}
        </div>
        
        <div>
          <label htmlFor="confirmPassword" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={handleChange}
            style={{ 
              width: "100%",
              padding: "0.75rem", 
              background: "#0d1117", 
              border: errors.confirmPassword ? "1px solid #ef4444" : "1px solid #30363d", 
              borderRadius: "6px",
              color: "#f0f6fc"
            }} 
          />
          {errors.confirmPassword && <p style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "0.25rem" }}>{errors.confirmPassword}</p>}
        </div>
        
        <div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
            <input 
              type="checkbox" 
              id="agreeTerms"
              name="agreeTerms"
              checked={formData.agreeTerms}
              onChange={handleChange}
              style={{ 
                marginTop: "0.25rem",
                accentColor: "#facc15"
              }}
            />
            <label htmlFor="agreeTerms" style={{ fontSize: "0.9rem", lineHeight: "1.4" }}>
              I agree to the StudyNotion <a href="/terms" style={{ color: "#facc15" }}>Terms of Service</a> and <a href="/privacy" style={{ color: "#facc15" }}>Privacy Policy</a>
            </label>
          </div>
          {errors.agreeTerms && <p style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "0.25rem" }}>{errors.agreeTerms}</p>}
        </div>
        
        <button 
          className="btn btn-accent" 
          style={{ 
            width: "100%", 
            padding: "0.9rem",
            fontSize: "1rem",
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
              Creating Account...
            </span>
          ) : (
            "Create Account"
          )}
        </button>
        
        <div style={{ textAlign: "center", marginTop: "1rem", color: "#8b949e" }}>
          Already have an account? <Link to="/login" style={{ color: "#facc15" }}>Log in</Link>
        </div>
        
        <div style={{ position: "relative", textAlign: "center", margin: "1.5rem 0" }}>
          <div style={{ 
            position: "absolute", 
            top: "50%", 
            left: 0, 
            right: 0, 
            height: "1px", 
            backgroundColor: "#30363d" 
          }}></div>
          <span style={{ 
            position: "relative", 
            backgroundColor: "#161b22", 
            padding: "0 1rem",
            color: "#8b949e",
            fontSize: "0.9rem"
          }}>Or sign up with</span>
        </div>
        
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <button 
            type="button"
            style={{ 
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.6rem 1.5rem",
              backgroundColor: "#0d1117",
              border: "1px solid #30363d",
              borderRadius: "6px",
              color: "#f0f6fc",
              cursor: "pointer",
              transition: "all 0.2s ease",
              width: "100%",
              justifyContent: "center"
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.66 15.63 16.88 16.79 15.71 17.57V20.34H19.28C21.36 18.42 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
              <path d="M12 23C14.97 23 17.46 22.02 19.28 20.34L15.71 17.57C14.73 18.23 13.48 18.63 12 18.63C9.14 18.63 6.72 16.7 5.84 14.1H2.18V16.94C4.01 20.53 7.71 23 12 23Z" fill="#34A853"/>
              <path d="M5.84 14.1C5.62 13.43 5.5 12.72 5.5 12C5.5 11.28 5.62 10.57 5.84 9.9V7.06H2.18C1.43 8.55 1 10.22 1 12C1 13.78 1.43 15.45 2.18 16.94L5.84 14.1Z" fill="#FBBC05"/>
              <path d="M12 5.38C13.62 5.38 15.06 5.94 16.21 7.02L19.36 3.87C17.45 2.09 14.97 1 12 1C7.71 1 4.01 3.47 2.18 7.06L5.84 9.9C6.72 7.3 9.14 5.38 12 5.38Z" fill="#EA4335"/>
            </svg>
            Google
          </button>
          
          <button 
            type="button"
            style={{ 
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.6rem 1.5rem",
              backgroundColor: "#0d1117",
              border: "1px solid #30363d",
              borderRadius: "6px",
              color: "#f0f6fc",
              cursor: "pointer",
              transition: "all 0.2s ease",
              width: "100%",
              justifyContent: "center"
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 0C5.37 0 0 5.37 0 12C0 17.31 3.435 21.795 8.205 23.385C8.805 23.49 9.03 23.13 9.03 22.815C9.03 22.53 9.015 21.585 9.015 20.58C6 21.135 5.22 19.845 4.98 19.17C4.845 18.825 4.26 17.76 3.75 17.475C3.33 17.25 2.73 16.695 3.735 16.68C4.68 16.665 5.355 17.55 5.58 17.91C6.66 19.725 8.385 19.215 9.075 18.9C9.18 18.12 9.495 17.595 9.84 17.295C7.17 16.995 4.38 15.96 4.38 11.37C4.38 10.065 4.845 8.985 5.61 8.145C5.49 7.845 5.07 6.615 5.73 4.965C5.73 4.965 6.735 4.65 9.03 6.195C9.99 5.925 11.01 5.79 12.03 5.79C13.05 5.79 14.07 5.925 15.03 6.195C17.325 4.635 18.33 4.965 18.33 4.965C18.99 6.615 18.57 7.845 18.45 8.145C19.215 8.985 19.68 10.05 19.68 11.37C19.68 15.975 16.875 16.995 14.205 17.295C14.64 17.67 15.015 18.39 15.015 19.515C15.015 21.12 15 22.41 15 22.815C15 23.13 15.225 23.505 15.825 23.385C18.2072 22.5807 20.2776 21.0497 21.7437 19.0074C23.2097 16.965 23.9996 14.5143 24 12C24 5.37 18.63 0 12 0Z" fill="white"/>
            </svg>
            GitHub
          </button>
        </div>
      </form>
    </div>
  );
}