

import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="text-center mt-20 py-12 border-t border-white/40 bg-white/20 backdrop-blur-sm rounded-t-[4rem]">
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center flex-wrap justify-center gap-6 text-sm font-black text-moe-blue/40 uppercase tracking-[0.2em]">
          <span>السرّية 🔒</span>
          <span className="w-1.5 h-1.5 bg-moe-blue/10 rounded-full"></span>
          <span>الأمان 🛡️</span>
          <span className="w-1.5 h-1.5 bg-moe-blue/10 rounded-full"></span>
          <span>الخصوصية 👤</span>
          <span className="w-1.5 h-1.5 bg-moe-blue/10 rounded-full"></span>
          <span>الاستماع 👂</span>
        </div>
        <div className="space-y-2">
            <p className="text-sm text-slate-400 font-black">
              &copy; {new Date().getFullYear()} منصة المرشد الذكي (EduMentor AI)
            </p>
            <p className="text-[10px] text-slate-300 font-black uppercase tracking-widest">
                مبادرة ذكية لدعم البيئة التعليمية في المملكة العربية السعودية 🇸🇦
            </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;