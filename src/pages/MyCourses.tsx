import Sidebar from "../components/Sidebar";

export default function MyCourses() {
  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <main style={{ flex: 1, padding: "2rem" }}>
        <h2>My Courses</h2>
        <div style={{
          backgroundColor: "#161b22",
          padding: "1rem",
          borderRadius: "8px",
          marginTop: "1rem"
        }}>
          {/* Placeholder course */}
          <div style={{ height: "100px", backgroundColor: "#1f2937", borderRadius: "6px" }}></div>
        </div>
      </main>
    </div>
  );
}
