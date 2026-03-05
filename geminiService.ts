import React from 'react';
import HomeIcon from '../icons/HomeIcon';
import PlusIcon from '../icons/PlusIcon';
import AdminIcon from '../icons/AdminIcon';
import type { View } from '../../types';

interface BottomNavProps {
    activeView: View;
    setView: (view: View) => void;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center w-full py-4 transition-all duration-500 group relative ${
                isActive ? 'text-moe-blue' : 'text-slate-400 hover:text-moe-blue/60'
            }`}
        >
            <div className={`p-3 rounded-2xl transition-all duration-500 ${isActive ? 'bg-moe-blue/10 scale-110 shadow-lg shadow-moe-blue/5' : 'group-hover:bg-slate-50'}`}>
                {icon}
            </div>
            <span className={`text-[11px] mt-2 font-black uppercase tracking-[0.1em] transition-all duration-500 ${isActive ? 'text-moe-dark scale-105' : 'opacity-60'}`}>{label}</span>
            {isActive && (
                <div className="absolute bottom-1 w-1.5 h-1.5 bg-moe-blue rounded-full shadow-lg shadow-moe-blue/50"></div>
            )}
        </button>
    );
};

const BottomNav: React.FC<BottomNavProps> = ({ activeView, setView }) => {
    return (
        <div className="fixed bottom-8 left-0 right-0 z-50 px-6 pointer-events-none">
            <nav className="max-w-md mx-auto bg-white/70 backdrop-blur-2xl border border-white rounded-[2.5rem] shadow-2xl shadow-moe-blue/10 pointer-events-auto overflow-hidden">
                <div className="flex justify-around items-center px-4">
                    <NavItem
                        icon={<HomeIcon />}
                        label="الرئيسية"
                        isActive={activeView === 'dashboard'}
                        onClick={() => setView('dashboard')}
                    />
                    <div className="w-px h-8 bg-slate-100/50"></div>
                    <NavItem
                        icon={<PlusIcon />}
                        label="بلاغ جديد"
                        isActive={activeView === 'form'}
                        onClick={() => setView('form')}
                    />
                    <div className="w-px h-8 bg-slate-100/50"></div>
                    <NavItem
                        icon={<AdminIcon />}
                        label="المشرف"
                        isActive={activeView === 'adminLogin' || activeView === 'adminDashboard'}
                        onClick={() => setView('adminLogin')}
                    />
                </div>
            </nav>
        </div>
    );
};

export default BottomNav;
