// src/components/Footer.js
import React from "react";

const Footer = () => {
  return (
    <footer style={{ 
      textAlign: "center", 
      padding: "30px 20px", 
      background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)", 
      color: "white", 
      marginTop: "40px"
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ margin: "0 0 10px 0", fontSize: "20px" }}>Audio Language Model (ALM)</h3>
          <p style={{ margin: "0", opacity: "0.9" }}>Ministry of Defence | Defence Research and Development Organisation</p>
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.2)", paddingTop: "20px" }}>
          <p style={{ margin: "0", opacity: "0.8" }}>
            &copy; 2025 DRDO - Ministry of Defence, Government of India. All rights reserved.
          </p>
          <p style={{ margin: "5px 0 0 0", fontSize: "14px", opacity: "0.7" }}>
            Smart Automation | Deep Learning Research
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
