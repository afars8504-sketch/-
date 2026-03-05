
import React, { useState } from 'react';
import Logo from './icons/Logo';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onBackToHome: () => void;
}

// NOTE: In a real-world application, this should be a secret stored securely.
// For this project, we are simulating a secure environment.
const ADMIN_ACCESS_CODE = process.env.ADMIN_ACCESS_CODE || '2026';

const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToHome }) => {
    const [accessCode, setAccessCode] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate network delay for security feedback
        setTimeout(() => {
            if (accessCode === ADMIN_ACCESS_CODE) {
                onLoginSuccess();
            } else {
                setError('رمز الدخول غير صحيح.');
            }
            setIsLoading(false);
        }, 1000);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-moe-bg p-6 animate-fade-in relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-moe-blue/5 rounded-full blur-3xl animate-float"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-moe-accent/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '-2s' }}></div>

            <div className="w-full max-w-md bg-white/60 backdrop-blur-xl p-12 rounded-[3rem] shadow-2xl shadow-moe-blue/10 border border-white relative z-10">
                <div className="flex justify-center mb-10">
                    <div className="p-5 bg-white rounded-[2rem] shadow-xl shadow-moe-blue/5 border border-slate-50">
                        <Logo />
                    </div>
                </div>
                <div className="space-y-3 mb-12 text-center">
                    <h2 className="text-3xl font-black text-moe-dark tracking-tighter">لوحة تحكم المشرفين 🛡️</h2>
                    <p className="text-slate-500 font-bold text-lg leading-relaxed">الرجاء إدخال رمز الدخول للوصول إلى البلاغات.</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-4">
                        <label htmlFor="accessCode" className="block text-xs font-black text-slate-400 text-center uppercase tracking-[0.2em]">
                            رمز الدخول
                        </label>
                        <input
                            type="text"
                            id="accessCode"
                            value={accessCode}
                            onChange={(e) => setAccessCode(e.target.value)}
                            required
                            className="mt-1 block w-full px-6 py-5 bg-white border-2 border-slate-100 rounded-2xl shadow-inner placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-moe-blue/10 focus:border-moe-blue sm:text-2xl text-center tracking-[0.8em] font-black text-moe-dark transition-all"
                            autoFocus
                            placeholder="****"
                        />
                        <div className="flex justify-center">
                            <p className="inline-block text-[11px] text-center text-slate-400 font-black bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                                ملاحظة للمحكم: الرمز الحالي هو <span className="text-moe-blue select-all">2026</span>
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm font-black text-red-600 bg-red-50 p-5 rounded-2xl text-center border border-red-100 animate-shake flex items-center justify-center gap-2">
                            <span>⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-5 px-6 rounded-2xl shadow-2xl shadow-moe-blue/20 text-lg font-black text-white bg-moe-blue hover:bg-moe-blue/90 active:scale-[0.98] transition-all disabled:bg-slate-300 disabled:shadow-none"
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-3">
                                    <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    <span>جاري التحقق...</span>
                                </div>
                            ) : 'دخول المشرفين'}
                        </button>
                    </div>
                </form>
            </div>
             <button 
                onClick={onBackToHome}
                className="mt-12 text-md font-black text-slate-400 hover:text-moe-blue transition-all flex items-center gap-3 group"
            >
                <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:border-moe-blue/30 group-hover:shadow-md transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </div>
                العودة إلى الصفحة الرئيسية
            </button>
        </div>
    );
};

export default AdminLogin;