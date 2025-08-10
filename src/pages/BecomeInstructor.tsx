export default function BecomeInstructor() {
  return (
    <section style={{
      backgroundColor: "#0d1117",
      color: "white",
      display: "flex",
      padding: "4rem",
      gap: "2rem"
    }}>
      <img src="/src/assets/instructor-bg.jpg" alt="Instructor" style={{ width: "400px", borderRadius: "10px" }} />
      <div>
        <h2>Become an <span style={{ color: "#00d8ff" }}>Instructor</span></h2>
        <p>We provide the tools and skills to teach what you love to millions of students worldwide.</p>
        <button className="btn btn-accent">Start Learning Today</button>
      </div>
    </section>
  );
}
