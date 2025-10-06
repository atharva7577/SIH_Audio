// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav style={{ 
      padding: "15px 30px", 
      background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)", 
      color: "white",
      boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: "1200px", margin: "0 auto" }}>
        <div>
          <h2 style={{ margin: "0", fontSize: "24px", fontWeight: "bold" }}>ALM - Audio Language Model</h2>
          <p style={{ margin: "5px 0 0 0", fontSize: "12px", opacity: "0.9" }}>Ministry of Defence | DRDO</p>
        </div>
        <div style={{ display: "flex", gap: "20px" }}>
          <Link to="/" style={{ color: "white", textDecoration: "none", fontWeight: "500" }}>Home</Link>
          <Link to="/audio-processor" style={{ color: "white", textDecoration: "none", fontWeight: "500" }}>Audio Processor</Link>
          <Link to="/data-annotation" style={{ color: "white", textDecoration: "none", fontWeight: "500" }}>Data Annotation</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
