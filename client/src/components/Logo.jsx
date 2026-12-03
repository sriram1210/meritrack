import React from "react";
const Logo = ({ className }) => {
    return (<div className={`flex items-center ${className}`}>
      <img src="/images/logo.png" alt="MeriTrack Logo" className={className || "h-10 w-auto"}/>
    </div>);
};
export default Logo;
