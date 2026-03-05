
import React from 'react';
import Logo from './icons/Logo';

const Header: React.FC = () => {
  return (
    <header className="text-center mb-10 animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <div className="bg-white p-5 rounded-[2rem] shadow-xl shadow-moe-blue/5 border border-slate-100 animate-float">
          <Logo />
        </div>
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-moe-dark tracking-tighter">المرشد الذكي</h1>
          <p className="text-moe-light-blue font-bold tracking-widest uppercase text-xs">EduMentor AI</p>
        </div>
      </div>
      
      <div className="mt-8 max-w-2xl mx-auto">
        <div className="bg-white/60 backdrop-blur-sm border border-white p-8 rounded-[2.5rem] shadow-sm">
          <p className="text-moe-dark leading-relaxed text-xl font-medium">
            مرحبًا بك في منصتك الآمنة والسرّية. نحن هنا لنستمع إليك ونساعدك في بناء بيئة تعليمية محفزة وناجحة 🌟
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm font-bold text-moe-blue">
            <span className="flex items-center gap-2 bg-moe-blue/5 px-4 py-2 rounded-xl">🛡️ سرية تامة</span>
            <span className="flex items-center gap-2 bg-moe-blue/5 px-4 py-2 rounded-xl">🤝 دعم مستمر</span>
            <span className="flex items-center gap-2 bg-moe-blue/5 px-4 py-2 rounded-xl">💡 حلول ذكية</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;