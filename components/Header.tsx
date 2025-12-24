import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="py-8 px-4 text-center">
      <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-white mb-2">
        NEON <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">STUDIO</span> AI
      </h1>
      <p className="text-gray-400 text-sm md:text-base max-w-lg mx-auto">
        Transforme fotos de produtos em editoriais de moda profissionais com tecnologia Gemini.
      </p>
    </header>
  );
};