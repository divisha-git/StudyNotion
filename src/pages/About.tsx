export default function About() {
  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "2rem" }}>
      <h1 style={{ marginBottom: "2rem" }}>About <span style={{ color: "#facc15" }}>StudyNotion</span></h1>
      
      <div style={{ 
        backgroundColor: "#161b22", 
        padding: "2rem", 
        borderRadius: "8px",
        marginBottom: "2rem"
      }}>
        <h2 style={{ marginBottom: "1rem" }}>Our Mission</h2>
        <p style={{ lineHeight: "1.6", color: "#8b949e" }}>
          At StudyNotion, we believe that everyone should have access to quality coding education. 
          Our mission is to democratize tech education and empower individuals to transform their 
          careers through accessible, practical, and project-based learning.
        </p>
      </div>
      
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", 
        gap: "2rem",
        marginBottom: "3rem"
      }}>
        <div style={{ backgroundColor: "#161b22", padding: "1.5rem", borderRadius: "8px" }}>
          <h3 style={{ marginBottom: "1rem" }}>10,000+</h3>
          <p style={{ color: "#8b949e" }}>Active Learners</p>
        </div>
        <div style={{ backgroundColor: "#161b22", padding: "1.5rem", borderRadius: "8px" }}>
          <h3 style={{ marginBottom: "1rem" }}>250+</h3>
          <p style={{ color: "#8b949e" }}>Courses Available</p>
        </div>
        <div style={{ backgroundColor: "#161b22", padding: "1.5rem", borderRadius: "8px" }}>
          <h3 style={{ marginBottom: "1rem" }}>98%</h3>
          <p style={{ color: "#8b949e" }}>Satisfaction Rate</p>
        </div>
      </div>
      
      <div style={{ marginBottom: "3rem" }}>
        <h2 style={{ marginBottom: "1.5rem" }}>Our Team</h2>
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", 
          gap: "1.5rem" 
        }}>
          {[1, 2, 3].map(id => (
            <div key={id} style={{ 
              backgroundColor: "#161b22", 
              borderRadius: "8px", 
              overflow: "hidden",
              border: "1px solid #30363d"
            }}>
              <div style={{ 
                height: "200px", 
                backgroundColor: "#1f2937"
              }}></div>
              <div style={{ padding: "1.5rem" }}>
                <h3 style={{ margin: "0 0 0.5rem 0" }}>Team Member {id}</h3>
                <p style={{ color: "#facc15", marginBottom: "0.5rem" }}>Position Title</p>
                <p style={{ color: "#8b949e" }}>Short bio about team member and their expertise.</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <h2 style={{ marginBottom: "1rem" }}>Join Our Community</h2>
        <p style={{ marginBottom: "1.5rem", color: "#8b949e" }}>
          Become part of our growing community of learners and instructors.
        </p>
        <div style={{ display: "flex", gap: "1rem" }}>
          <button className="btn btn-accent">Explore Courses</button>
          <button className="btn btn-dark">Become an Instructor</button>
        </div>
      </div>
    </div>
  );
}