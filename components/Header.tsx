
import React from 'react';

const Logo: React.FC = () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="#6d28d9" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M2 7L12 12L22 7" stroke="#0891b2" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M12 22V12" stroke="#7c3aed" strokeWidth="2" strokeLinejoin="round"/>
    </svg>
);


const Header: React.FC = () => {
  return (
    <header className="bg-zanvexis-dark-card shadow-lg">
      <div className="container mx-auto px-4 py-4 flex items-center">
        <Logo />
        <h1 className="ml-3 text-2xl font-bold text-white">
          Zanvexis <span className="font-light text-zanvexis-text-dark">Calculadora de Impostos Rápida</span>
        </h1>
      </div>
    </header>
  );
};

export default Header;
