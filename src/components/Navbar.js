// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav style={{ padding: "10px 20px", background: "#4CAF50", color: "white" }}>
      <h2>My React Website</h2>
      <div>
        <Link to="/" style={{ margin: "0 10px", color: "white", textDecoration: "none" }}>Home</Link>
        <Link to="/about" style={{ margin: "0 10px", color: "white", textDecoration: "none" }}>About</Link>
        <Link to="/contact" style={{ margin: "0 10px", color: "white", textDecoration: "none" }}>Contact</Link>
      </div>
    </nav>
  );
};

export default Navbar;
