import Sidebar from "../components/Sidebar";

export default function Dashboard() {
  // Mock data for dashboard
  const stats = [
    { title: "Enrolled Courses", value: 5, change: "+2" },
    { title: "Hours Watched", value: 42, change: "+12" },
    { title: "Completion Rate", value: "78%", change: "+8%" },
    { title: "Certificates", value: 3, change: "+1" }
  ];
  
  const recentCourses = [
    { id: 1, title: "Advanced React Patterns", progress: 85 },
    { id: 2, title: "Node.js Backend Fundamentals", progress: 65 },
    { id: 3, title: "UI/UX Design Principles", progress: 45 }
  ];
  
  const upcomingEvents = [
    { id: 1, title: "Live Q&A Session", date: "Tomorrow, 3:00 PM", instructor: "Alex Johnson" },
    { id: 2, title: "Project Submission", date: "Oct 15, 11:59 PM", instructor: "Sarah Miller" }
  ];

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <main style={{ flex: 1, padding: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <h1>Dashboard</h1>
          <div style={{ display: "flex", gap: "1rem" }}>
            <div style={{ position: "relative" }}>
              <input 
                type="text" 
                placeholder="Search courses..." 
                style={{ 
                  padding: "0.6rem 1rem 0.6rem 2.5rem", 
                  background: "#0d1117", 
                  border: "1px solid #30363d", 
                  borderRadius: "6px",
                  color: "#f0f6fc",
                  width: "250px"
                }} 
              />
              <svg 
                style={{ 
                  position: "absolute", 
                  left: "12px", 
                  top: "50%", 
                  transform: "translateY(-50%)", 
                  color: "#8b949e" 
                }} 
                width="18" 
                height="18" 
                viewBox="0 0 24 24" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <button className="btn btn-dark" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 17H20L18.5951 15.5951C18.2141 15.2141 18 14.6973 18 14.1585V11C18 8.38757 16.3304 6.16509 14 5.34142V5C14 3.89543 13.1046 3 12 3C10.8954 3 10 3.89543 10 5V5.34142C7.66962 6.16509 6 8.38757 6 11V14.1585C6 14.6973 5.78595 15.2141 5.40493 15.5951L4 17H9M15 17V18C15 19.6569 13.6569 21 12 21C10.3431 21 9 19.6569 9 18V17M15 17H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <div style={{ 
              width: "40px", 
              height: "40px", 
              borderRadius: "50%", 
              backgroundColor: "#1f2937",
              backgroundImage: "linear-gradient(45deg, #0d1117, #1f2937)",
              cursor: "pointer"
            }}></div>
          </div>
        </div>
        
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", 
          gap: "1.5rem",
          marginBottom: "3rem"
        }}>
          {stats.map((stat, index) => (
            <div key={index} style={{ 
              backgroundColor: "#161b22", 
              padding: "1.5rem", 
              borderRadius: "8px",
              border: "1px solid #30363d"
            }}>
              <h3 style={{ 
                fontSize: "1.1rem", 
                fontWeight: 500, 
                marginBottom: "0.5rem",
                color: "#8b949e"
              }}>{stat.title}</h3>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                <span style={{ fontSize: "1.8rem", fontWeight: "bold" }}>{stat.value}</span>
                <span style={{ 
                  color: "#00c896", 
                  backgroundColor: "rgba(0, 200, 150, 0.1)", 
                  padding: "0.2rem 0.5rem", 
                  borderRadius: "20px",
                  fontSize: "0.8rem"
                }}>{stat.change}</span>
              </div>
            </div>
          ))}
        </div>
        
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "2rem" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2>Continue Learning</h2>
              <a href="/my-courses" style={{ color: "#facc15", fontSize: "0.9rem" }}>View All</a>
            </div>
            
            <div style={{ 
              backgroundColor: "#161b22", 
              padding: "1.5rem", 
              borderRadius: "8px",
              border: "1px solid #30363d"
            }}>
              {recentCourses.map(course => (
                <div key={course.id} style={{ marginBottom: "1.5rem", paddingBottom: "1.5rem", borderBottom: "1px solid #30363d" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 500 }}>{course.title}</h3>
                    <span style={{ color: "#facc15" }}>{course.progress}%</span>
                  </div>
                  <div style={{ 
                    height: "8px", 
                    backgroundColor: "#0d1117", 
                    borderRadius: "4px",
                    overflow: "hidden"
                  }}>
                    <div style={{ 
                      width: `${course.progress}%`, 
                      height: "100%", 
                      backgroundColor: "#facc15",
                      borderRadius: "4px"
                    }}></div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
                    <button className="btn btn-dark" style={{ padding: "0.4rem 0.8rem" }}>Resume</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2>Upcoming Events</h2>
              <a href="/calendar" style={{ color: "#facc15", fontSize: "0.9rem" }}>View Calendar</a>
            </div>
            
            <div style={{ 
              backgroundColor: "#161b22", 
              padding: "1.5rem", 
              borderRadius: "8px",
              border: "1px solid #30363d"
            }}>
              {upcomingEvents.map(event => (
                <div key={event.id} style={{ 
                  marginBottom: "1.5rem", 
                  padding: "1rem", 
                  backgroundColor: "#0d1117", 
                  borderRadius: "6px",
                  borderLeft: "3px solid #facc15"
                }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 500, marginBottom: "0.25rem" }}>{event.title}</h3>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z" stroke="#facc15" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M15.6947 13.7H15.7037M15.6947 16.7H15.7037M11.9955 13.7H12.0045M11.9955 16.7H12.0045M8.29431 13.7H8.30329M8.29431 16.7H8.30329" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span style={{ fontSize: "0.9rem", color: "#8b949e" }}>{event.date}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V19C4 19.55 4.45 20 5 20H19C19.55 20 20 19.55 20 19V18C20 15.34 14.67 14 12 14Z" fill="#facc15"/>
                    </svg>
                    <span style={{ fontSize: "0.9rem", color: "#8b949e" }}>{event.instructor}</span>
                  </div>
                </div>
              ))}
              
              <div style={{ marginTop: "1.5rem" }}>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 500, marginBottom: "1rem" }}>Recommended Courses</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {["TypeScript Mastery", "Cloud Architecture", "GraphQL APIs"].map((course, index) => (
                    <div key={index} style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      gap: "0.75rem",
                      padding: "0.75rem",
                      backgroundColor: "#0d1117",
                      borderRadius: "6px"
                    }}>
                      <div style={{ 
                        width: "40px", 
                        height: "40px", 
                        borderRadius: "6px", 
                        backgroundColor: "#1f2937",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 5V19M5 12H19" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <span>{course}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}