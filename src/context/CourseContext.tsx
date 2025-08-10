import React, { createContext, useState, useEffect } from 'react';

export const CourseContext = createContext();

export const CourseProvider = ({ children }) => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  
  useEffect(() => {
    // Load from localStorage on initial render
    const savedCourses = JSON.parse(localStorage.getItem('enrolledCourses')) || [];
    setEnrolledCourses(savedCourses);
  }, []);

  const enrollCourse = (course) => {
    setEnrolledCourses(prev => {
      const newCourses = [...prev, { ...course, progress: 0 }];
      localStorage.setItem('enrolledCourses', JSON.stringify(newCourses));
      return newCourses;
    });
  };

  const updateProgress = (courseId, progress) => {
    setEnrolledCourses(prev => {
      const updated = prev.map(c => 
        c.id === courseId ? { ...c, progress } : c
      );
      localStorage.setItem('enrolledCourses', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <CourseContext.Provider value={{ enrolledCourses, enrollCourse, updateProgress }}>
      {children}
    </CourseContext.Provider>
  );
};