
import React from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Calculator from './components/Calculator';

const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Calculator />
      </main>
      <Footer />
    </div>
  );
};

export default App;
