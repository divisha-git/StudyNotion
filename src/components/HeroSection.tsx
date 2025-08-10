export default function HeroSection() {
  return (
    <section style={{
      backgroundImage: "url('/src/assets/hero-bg.jpg')",
      backgroundSize: "cover",
      backgroundPosition: "center",
      padding: "6rem 2rem",
      textAlign: "center",
      color: "white",
      position: "relative"
    }}>
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.6)"
      }}></div>

      <div style={{ position: "relative", zIndex: 2 }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
          Empower Your Future with <span style={{ color: "#00d8ff" }}>Coding Skills</span>
        </h1>
        <p style={{ color: "#ccc", maxWidth: "600px", margin: "1rem auto" }}>
          Learn at your own pace, from anywhere in the world, with hands-on projects, quizzes, and instructor feedback.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <button className="btn btn-accent">Learn More</button>
          <button className="btn btn-dark">Book a Demo</button>
        </div>
      </div>
    </section>
  );
}
