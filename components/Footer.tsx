
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-zanvexis-dark-card mt-12 py-6">
      <div className="container mx-auto px-4 text-center text-zanvexis-text-dark">
        <p>&copy; {new Date().getFullYear()} Zanvexis - A Revolução das Automações</p>
      </div>
    </footer>
  );
};

export default Footer;
