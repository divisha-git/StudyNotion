export default function Login() {
  return (
    <div style={{ 
      maxWidth: "400px", 
      margin: "4rem auto", 
      padding: "2rem",
      backgroundColor: "#161b22",
      borderRadius: "8px",
      border: "1px solid #30363d"
    }}>
      <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>Login to Your Account</h2>
      
      <form style={{ display: "grid", gap: "1.5rem" }}>
        <div>
          <label htmlFor="email" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>Email Address</label>
          <input 
            id="email"
            type="email" 
            placeholder="you@example.com"
            style={{ 
              width: "100%",
              padding: "0.75rem", 
              background: "#0d1117", 
              border: "1px solid #30363d", 
              borderRadius: "4px",
              color: "#f0f6fc"
            }} 
          />
        </div>
        
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <label htmlFor="password" style={{ fontWeight: 500 }}>Password</label>
            <a href="/forgot-password" style={{ color: "#facc15", fontSize: "0.9rem" }}>Forgot Password?</a>
          </div>
          <input 
            id="password"
            type="password" 
            placeholder="••••••••"
            style={{ 
              width: "100%",
              padding: "0.75rem", 
              background: "#0d1117", 
              border: "1px solid #30363d", 
              borderRadius: "4px",
              color: "#f0f6fc"
            }} 
          />
        </div>
        
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <input 
            type="checkbox" 
            id="remember"
            style={{ accentColor: "#facc15" }}
          />
          <label htmlFor="remember" style={{ fontSize: "0.9rem" }}>Remember me</label>
        </div>
        
        <button className="btn btn-accent" style={{ width: "100%" }}>Sign In</button>
        
        <div style={{ textAlign: "center", marginTop: "1rem", color: "#8b949e" }}>
          Don't have an account? <a href="/signup" style={{ color: "#facc15" }}>Sign Up</a>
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
          }}>Or continue with</span>
        </div>
        
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <button style={{ 
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.5rem 1rem",
            backgroundColor: "#0d1117",
            border: "1px solid #30363d",
            borderRadius: "4px",
            color: "#f0f6fc",
            cursor: "pointer"
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.66 15.63 16.88 16.79 15.71 17.57V20.34H19.28C21.36 18.42 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
              <path d="M12 23C14.97 23 17.46 22.02 19.28 20.34L15.71 17.57C14.73 18.23 13.48 18.63 12 18.63C9.14 18.63 6.72 16.7 5.84 14.1H2.18V16.94C4.01 20.53 7.71 23 12 23Z" fill="#34A853"/>
              <path d="M5.84 14.1C5.62 13.43 5.5 12.72 5.5 12C5.5 11.28 5.62 10.57 5.84 9.9V7.06H2.18C1.43 8.55 1 10.22 1 12C1 13.78 1.43 15.45 2.18 16.94L5.84 14.1Z" fill="#FBBC05"/>
              <path d="M12 5.38C13.62 5.38 15.06 5.94 16.21 7.02L19.36 3.87C17.45 2.09 14.97 1 12 1C7.71 1 4.01 3.47 2.18 7.06L5.84 9.9C6.72 7.3 9.14 5.38 12 5.38Z" fill="#EA4335"/>
            </svg>
            Google
          </button>
          
          <button style={{ 
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.5rem 1rem",
            backgroundColor: "#0d1117",
            border: "1px solid #30363d",
            borderRadius: "4px",
            color: "#f0f6fc",
            cursor: "pointer"
          }}>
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