import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function Payment() {
  const { state } = useLocation();
  const course = state?.selectedCourse;
  const [paymentStatus, setPaymentStatus] = useState('pending'); // pending, qr, verifying, completed
  const [verificationCount, setVerificationCount] = useState(0);

  // Simulate payment verification every 5 seconds
  useEffect(() => {
    let intervalId;
    if (paymentStatus === 'qr') {
      intervalId = setInterval(() => {
        setVerificationCount(prev => {
          const newCount = prev + 1;
          // After 3 checks (15 seconds), simulate successful payment
          if (newCount >= 3) {
            setPaymentStatus('completed');
            clearInterval(intervalId);
          }
          return newCount;
        });
      }, 5000);
    }
    
    return () => clearInterval(intervalId);
  }, [paymentStatus]);

  const handleCompletePayment = () => {
    setPaymentStatus('qr');
    setVerificationCount(0);
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1>Enrollment: {course?.title}</h1>
      
      <div style={{ 
        backgroundColor: "#161b22", 
        borderRadius: "8px", 
        padding: "2rem",
        border: "1px solid #30363d",
        marginTop: "2rem"
      }}>
        <h2>Payment Details</h2>
        <p>You're enrolling in: <strong>{course?.title}</strong></p>
        <p>Category: {course?.category}</p>
        <p style={{ fontSize: "1.5rem", margin: "1.5rem 0" }}>
          Amount: <strong>₹499</strong>
        </p>
        
        {paymentStatus === 'pending' && (
          <div style={{ marginTop: "2rem" }}>
            <button 
              className="btn btn-primary"
              onClick={handleCompletePayment}
              style={{ width: "100%", padding: "0.75rem" }}
            >
              Complete Payment
            </button>
          </div>
        )}
        
        {paymentStatus === 'qr' && (
          <div style={{ marginTop: "2rem", textAlign: "center" }}>
            <p>Scan this QR code to complete payment</p>
            
            <div style={{ 
              backgroundColor: "white", 
              padding: "1.5rem", 
              display: "inline-block",
              margin: "1.5rem 0",
              borderRadius: "8px"
            }}>
              <img 
                src="/img/GooglePay_QR.png" 
                alt="UPI QR Code" 
                style={{ width: "200px", height: "200px" }} 
              />
            </div>
            
            <p style={{ color: "#8b949e", fontSize: "0.9rem" }}>
              Use any UPI app to scan the QR code
            </p>
            
            <div style={{ 
              backgroundColor: "#1f2937", 
              padding: "1rem", 
              borderRadius: "6px",
              margin: "1.5rem 0",
              textAlign: "left"
            }}>
              <p style={{ margin: "0.25rem 0" }}><strong>Manual Payment:</strong></p>
              <p style={{ margin: "0.25rem 0" }}>UPI ID: mdivisha2005@oksbi</p>
              <p style={{ margin: "0.25rem 0" }}>Amount: ₹499</p>
              <p style={{ margin: "0.25rem 0" }}>Note: {course.title.substring(0, 30)}</p>
            </div>
            
            <div style={{ 
              backgroundColor: "#1a202c", 
              padding: "1rem", 
              borderRadius: "6px",
              margin: "1.5rem 0"
            }}>
              <p style={{ display: "flex", alignItems: "center" }}>
                <span style={{ 
                  width: "24px", 
                  height: "24px", 
                  borderRadius: "50%", 
                  backgroundColor: verificationCount > 0 ? "#10b981" : "#4a5568",
                  display: "inline-flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  marginRight: "0.5rem"
                }}>
                  {verificationCount > 0 ? "✓" : "1"}
                </span>
                Payment initiated
              </p>
              
              <p style={{ display: "flex", alignItems: "center" }}>
                <span style={{ 
                  width: "24px", 
                  height: "24px", 
                  borderRadius: "50%", 
                  backgroundColor: verificationCount > 1 ? "#10b981" : "#4a5568",
                  display: "inline-flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  marginRight: "0.5rem"
                }}>
                  {verificationCount > 1 ? "✓" : "2"}
                </span>
                Payment processing
              </p>
              
              <p style={{ display: "flex", alignItems: "center" }}>
                <span style={{ 
                  width: "24px", 
                  height: "24px", 
                  borderRadius: "50%", 
                  backgroundColor: verificationCount > 2 ? "#10b981" : "#4a5568",
                  display: "inline-flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  marginRight: "0.5rem"
                }}>
                  {verificationCount > 2 ? "✓" : "3"}
                </span>
                Payment verification
              </p>
            </div>
            
            <button 
              className="btn btn-secondary"
              onClick={() => setPaymentStatus('pending')}
              style={{ marginRight: "1rem" }}
            >
              Cancel Payment
            </button>
          </div>
        )}
        
        {paymentStatus === 'completed' && (
          <div style={{ 
            marginTop: "2rem", 
            textAlign: "center",
            padding: "2rem 0"
          }}>
            <div style={{ fontSize: "3rem", color: "#10b981", marginBottom: "1rem" }}>✓</div>
            <h2>Payment Successful!</h2>
            <p>You're now enrolled in <strong>{course.title}</strong></p>
            <button 
              className="btn btn-primary"
              onClick={() => window.location.href = "/"}
              style={{ marginTop: "1.5rem" }}
            >
              Back to Courses
            </button>
          </div>
        )}
      </div>
    </div>
  );
}