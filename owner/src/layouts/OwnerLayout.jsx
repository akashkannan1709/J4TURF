import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { OwnerSidebar, AuthenticatedNavbar } from "@components/layout";

const OwnerLayout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <div className="flex flex-col min-h-screen max-w-full overflow-hidden">
      <AuthenticatedNavbar toggleSidebar={toggleSidebar} />
      
      <div className="flex flex-1 pt-16 min-w-0 relative">
        {/* Sidebar */}
        <OwnerSidebar
          isOpen={isOpen}
          toggleSidebar={toggleSidebar}
          className={`${
            isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        />

        {/* Overlay for mobile when sidebar is open */}
        {isOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-20 lg:hidden" 
            onClick={toggleSidebar}
          ></div>
        )}

        {/* Main Content Area */}
        <main
          className={`
            flex-1 
            min-w-0 
            overflow-x-hidden 
            overflow-y-auto 
            p-4 
            transition-all 
            duration-300 
            ease-in-out
            ${isOpen ? "lg:ml-0" : "ml-0"}
          `}
        >
          <div className="container mx-auto max-w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

// Explicit default export to resolve SyntaxError in index.jsx
export default OwnerLayout;