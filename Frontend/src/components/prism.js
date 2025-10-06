import React from "react";
import "./prism.css";


const PrismBackground = ({ children }) => {
  return <div className="prism-bg min-h-screen w-full">{children}</div>;
};

export default PrismBackground;
