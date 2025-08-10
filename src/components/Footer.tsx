export default function Footer() {
  return (
    <footer style={{
      backgroundColor: "#0d1117",
      color: "#8b949e",
      padding: "3rem 2rem",
      borderTop: "1px solid #222"
    }}>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "2rem",
        maxWidth: "1200px",
        margin: "0 auto"
      }}>
        <div>
          <h3 style={{ color: "#f0f6fc", marginBottom: "1rem" }}>
            <span style={{ color: "#facc15" }}>S</span>tudyNotion
          </h3>
          <p>Empowering learners worldwide with quality coding education.</p>
        </div>
        
        <div>
          <h4 style={{ color: "#f0f6fc", marginBottom: "1rem" }}>Quick Links</h4>
          <ul style={{ listStyle: "none", padding: 0 }}>
            <li style={{ marginBottom: "0.5rem" }}><a href="/">Home</a></li>
            <li style={{ marginBottom: "0.5rem" }}><a href="/catalog">Catalog</a></li>
            <li style={{ marginBottom: "0.5rem" }}><a href="/about">About Us</a></li>
            <li style={{ marginBottom: "0.5rem" }}><a href="/contact">Contact</a></li>
          </ul>
        </div>
        
        <div>
          <h4 style={{ color: "#f0f6fc", marginBottom: "1rem" }}>Connect</h4>
          <div style={{ display: "flex", gap: "1rem" }}>
            <a href="#" style={{ color: "#8b949e" }}>Twitter</a>
            <a href="#" style={{ color: "#8b949e" }}>LinkedIn</a>
            <a href="#" style={{ color: "#8b949e" }}>YouTube</a>
          </div>
        </div>
        
        <div>
          <h4 style={{ color: "#f0f6fc", marginBottom: "1rem" }}>Newsletter</h4>
          <form style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <input 
              type="email" 
              placeholder="Your email" 
              style={{ 
                padding: "0.5rem", 
                background: "#161b22", 
                border: "1px solid #30363d", 
                borderRadius: "4px",
                color: "#f0f6fc"
              }} 
            />
            <button 
              className="btn btn-accent" 
              style={{ alignSelf: "flex-start" }}
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
      
      <div style={{ 
        textAlign: "center", 
        marginTop: "3rem", 
        paddingTop: "1.5rem", 
        borderTop: "1px solid #30363d" 
      }}>
        <p>&copy; {new Date().getFullYear()} StudyNotion. All rights reserved.</p>
      </div>
    </footer>
  );
}