import { useNavigate } from 'react-router-dom';

export default function Catalog() {
  const courses = [
     { id: 1, title: "Web Development Bootcamp", description: "Learn full-stack development with React and Node.js", category: "Web Dev" },
  { id: 2, title: "Data Science Fundamentals", description: "Master Python for data analysis and visualization", category: "Data Science" },
  { id: 3, title: "Mobile App Development", description: "Build iOS and Android apps with React Native", category: "Mobile" },
  { id: 4, title: "UI/UX Design Principles", description: "Create beautiful and functional user interfaces", category: "Design" },
  { id: 5, title: "Blockchain Essentials", description: "Understand blockchain technology and smart contracts", category: "Blockchain" },
  { id: 6, title: "Cloud Computing with AWS", description: "Deploy and manage applications on AWS", category: "Cloud" },
  { id: 7, title: "Cybersecurity Basics", description: "Learn how to protect systems and data from cyber threats", category: "Security" },
  { id: 8, title: "Machine Learning with Python", description: "Implement machine learning algorithms and models", category: "AI/ML" },
  { id: 9, title: "Game Development with Unity", description: "Create 2D and 3D games using Unity engine", category: "Game Dev" },
  { id: 10, title: "DevOps Foundations", description: "Streamline development with CI/CD and automation tools", category: "DevOps" },
  { id: 11, title: "Digital Marketing Strategies", description: "Boost brand presence with SEO, SEM, and social media", category: "Marketing" },
  { id: 12, title: "AR/VR Development", description: "Build immersive augmented and virtual reality experiences", category: "AR/VR" },
  { id: 13, title: "Big Data Analytics", description: "Analyze large datasets with Hadoop and Spark", category: "Data Science" },
  { id: 14, title: "Python for Beginners", description: "Start coding with Python from scratch", category: "Programming" },
  { id: 15, title: "Artificial Intelligence Concepts", description: "Explore AI principles and real-world applications", category: "AI/ML" },
  { id: 16, title: "E-commerce Website Development", description: "Build and launch online stores with payment integration", category: "Web Dev" }
  ];

  const navigate = useNavigate();

  const handleEnrollClick = (course) => {
    navigate('/payment', { state: { selectedCourse: course } });
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "2rem" }}>Course Catalog</h1>
      
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", 
        gap: "2rem" 
      }}>
        {courses.map(course => (
          <div key={course.id} style={{ 
            backgroundColor: "#161b22", 
            borderRadius: "8px", 
            overflow: "hidden",
            border: "1px solid #30363d"
          }}>
            <div style={{ 
              height: "160px", 
              backgroundColor: "#1f2937", 
              backgroundImage: "linear-gradient(to right, #1f2937, #0d1117)"
            }}></div>
            <div style={{ padding: "1.5rem" }}>
              <span style={{ 
                backgroundColor: "#0d1117", 
                color: "#facc15", 
                padding: "0.25rem 0.5rem", 
                borderRadius: "4px", 
                fontSize: "0.8rem"
              }}>
                {course.category}
              </span>
              <h3 style={{ margin: "0.75rem 0" }}>{course.title}</h3>
              <p style={{ color: "#8b949e", marginBottom: "1.5rem" }}>{course.description}</p>
              <button 
                className="btn btn-accent" 
                style={{ width: "100%" }}
                onClick={() => handleEnrollClick(course)}
              >
                Enroll Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}