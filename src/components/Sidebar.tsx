import { Link } from "react-router-dom";

export default function Sidebar() {
  // Function to scroll to top on navigation
  const scrollToTop = () => {
    window.scrollTo(0, 0);
  };

  return (
    <aside style={{
      width: "220px",
      backgroundColor: "#161b22",
      padding: "2rem 1rem",
      display: "flex",
      flexDirection: "column",
      gap: "1.2rem",
      borderRight: "1px solid #222"
    }}>
      <div style={{ 
        display: "flex", 
        alignItems: "center", 
        gap: "0.75rem", 
        padding: "0.75rem",
        backgroundColor: "#0d1117",
        borderRadius: "8px",
        marginBottom: "1rem"
      }}>
        <div style={{ 
          width: "36px", 
          height: "36px", 
          borderRadius: "50%", 
          backgroundColor: "#1f2937",
          backgroundImage: "linear-gradient(45deg, #0d1117, #1f2937)"
        }}></div>
        <div>
          <div style={{ fontWeight: 500 }}>Alex Johnson</div>
          <div style={{ fontSize: "0.8rem", color: "#8b949e" }}>Student</div>
        </div>
      </div>

      {/* Changed to proper route */}
      <Link 
        to="/dashboard" 
        onClick={scrollToTop}
        style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 13H10C10.55 13 11 12.55 11 12V4C11 3.45 10.55 3 10 3H4C3.45 3 3 3.45 3 4V12C3 12.55 3.45 13 4 13ZM4 21H10C10.55 21 11 20.55 11 20V16C11 15.45 10.55 15 10 15H4C3.45 15 3 15.45 3 16V20C3 20.55 3.45 21 4 21ZM14 21H20C20.55 21 21 20.55 21 20V12C21 11.45 20.55 11 20 11H14C13.45 11 13 11.45 13 12V20C13 20.55 13.45 21 14 21ZM13 4V8C13 8.55 13.45 9 14 9H20C20.55 9 21 8.55 21 8V4C21 3.45 20.55 3 20 3H14C13.45 3 13 3.45 13 4Z" fill="#facc15"/>
        </svg>
        Dashboard
      </Link>
      
      <Link 
        to="/profile" 
        onClick={scrollToTop}
        style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V19C4 19.55 4.45 20 5 20H19C19.55 20 20 19.55 20 19V18C20 15.34 14.67 14 12 14Z" fill="#8b949e"/>
        </svg>
        My Profile
      </Link>
      
      {/* Fixed route path */}
      <Link 
        to="/catalog" 
        onClick={scrollToTop}
        style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 3L1 9L12 15L21 10.09V17H23V9L12 3ZM5 13.11V17.64L12 21L19 17.64V13.11L12 17L5 13.11Z" fill="#8b949e"/>
        </svg>
        My Courses
      </Link>
      
      <Link 
        to="/add-course" 
        onClick={scrollToTop}
        style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 10H2V12H14V10ZM14 6H2V8H14V6ZM2 16H10V14H2V16ZM21.5 11.5L23 13L16 20L11.5 15.5L13 14L16 17L21.5 11.5Z" fill="#8b949e"/>
        </svg>
        Add Course
      </Link>
      
      <Link 
        to="/settings" 
        onClick={scrollToTop}
        style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19.14 12.94C19.08 12.78 19.04 12.61 18.96 12.45C18.79 12.05 18.62 11.66 18.43 11.28L19.74 9.87C19.9 9.71 19.94 9.5 19.89 9.31C19.67 8.54 19.35 7.81 18.94 7.14C18.8 6.93 18.59 6.82 18.36 6.82C18.29 6.82 18.22 6.83 18.15 6.86L16.65 7.83C16.3 7.55 15.92 7.3 15.52 7.09L15.29 5.43C15.27 5.18 15.11 4.97 14.87 4.89C14.08 4.64 13.26 4.5 12.43 4.5C12.29 4.5 12.16 4.5 12.02 4.5C11.77 4.52 11.57 4.7 11.54 4.95L11.31 6.61C10.91 6.82 10.53 7.07 10.18 7.35L8.68 6.38C8.43 6.23 8.13 6.27 7.92 6.47C7.31 7.12 6.81 7.85 6.44 8.64C6.32 8.88 6.35 9.17 6.52 9.37L7.83 10.78C7.64 11.16 7.47 11.55 7.3 11.95C7.24 12.11 7.2 12.28 7.14 12.44C7.07 12.6 6.98 12.75 6.88 12.88L5.57 14.29C5.41 14.45 5.37 14.66 5.42 14.85C5.64 15.62 5.96 16.35 6.37 17.02C6.51 17.23 6.72 17.34 6.95 17.34C7.02 17.34 7.09 17.33 7.16 17.3L8.66 16.33C9.01 16.61 9.39 16.86 9.79 17.07L10.02 18.73C10.04 18.98 10.2 19.19 10.44 19.27C11.23 19.52 12.05 19.66 12.88 19.66C13.71 19.66 14.53 19.52 15.32 19.27C15.56 19.19 15.72 18.98 15.74 18.73L15.97 17.07C16.37 16.86 16.75 16.61 17.1 16.33L18.6 17.3C18.67 17.33 18.74 17.34 18.81 17.34C19.04 17.34 19.25 17.23 19.39 17.02C19.8 16.35 20.12 15.62 20.34 14.85C20.39 14.66 20.35 14.45 20.19 14.29L18.88 12.88C18.98 12.75 19.07 12.6 19.14 12.94ZM12.43 15.5C10.76 15.5 9.41 14.16 9.41 12.5C9.41 10.84 10.76 9.5 12.43 9.5C14.1 9.5 15.45 10.84 15.45 12.5C15.45 14.16 14.1 15.5 12.43 15.5Z" fill="#8b949e"/>
        </svg>
        Settings
      </Link>
      
      <div style={{ marginTop: "2rem" }}>
        <Link 
          to="/logout" 
          onClick={scrollToTop}
          style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "0.75rem",
            color: "#f87171"
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 7L15.59 8.41L18.17 11H8V13H18.17L15.59 15.59L17 17L22 12L17 7ZM4 5H12V3H4C2.9 3 2 3.9 2 5V19C2 20.1 2.9 21 4 21H12V19H4V5Z" fill="#f87171"/>
          </svg>
          Logout
        </Link>
      </div>
    </aside>
  );
}