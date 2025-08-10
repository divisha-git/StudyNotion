import { Link } from "react-router-dom";

export default function Navbar() {
  // Simulated logged in state
  const isLoggedIn = false;
  
  return (
    <nav style={{
      backgroundColor: "#0d1117",
      padding: "1rem 2rem",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      borderBottom: "1px solid #222"
    }}>
      <div style={{ fontWeight: "bold", fontSize: "1.3rem" }}>
        <Link to="/">
          <span style={{ color: "#facc15" }}>S</span>tudyNotion
        </Link>
      </div>
      <div style={{ display: "flex", gap: "1.5rem" }}>
        <Link to="/">Home</Link>
        <Link to="/catalog">Catalog</Link>
        <Link to="/about">About Us</Link>
        <Link to="/contact">Contact Us</Link>
        <Link to="/dashboard">Dashboard</Link>
      </div>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        {isLoggedIn ? (
          <Link to="/dashboard" className="btn btn-accent">Dashboard</Link>
        ) : (
          <>
            <Link to="/login" className="btn btn-dark">Log in</Link>
            <Link to="/signup" className="btn btn-accent">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}