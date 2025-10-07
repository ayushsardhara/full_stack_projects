import React, { useState, useEffect } from "react";

function WelcomePage() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Update the time every second
    const intervalId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Clean up the interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "50px", fontFamily: "Arial" }}>
      <h1>Welcome to My React Page!</h1>
      <p>
        Current Date and Time:{" "}
        <strong>{currentTime.toLocaleString()}</strong>
      </p>
    </div>
  );
}

export default WelcomePage;
