
import React, { useState, useEffect } from 'react';
import type { SubmissionLog } from '../types';
import { SubmitterType, ProblemType, Gender } from '../types';
import { problemTypeColors } from '../constants';

interface DashboardProps {
  onStartForm: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onStartForm }) => {
    const [stats, setStats] = useState({
        total: 0,
        bySubmitter: { [SubmitterType.Student]: 0, [SubmitterType.Teacher]: 0 },
        byGender: { [Gender.Male]: 0, [Gender.Female]: 0 },
        byProblemType: {} as Record<ProblemType, number>
    });
    const [filter, setFilter] = useState<SubmitterType | 'All'>('All');

    useEffect(() => {
        try {
            const allLogs: SubmissionLog[] = JSON.parse(localStorage.getItem('submissionLogs') || '[]');
            
            const filteredLogs = filter === 'All' 
                ? allLogs 
                : allLogs.filter(log => log.submitterType === filter);

            const statsFromFilteredLogs = {
                total: filteredLogs.length,
                byProblemType: {} as Record<ProblemType, number>
            };

            filteredLogs.forEach(log => {
                statsFromFilteredLogs.byProblemType[log.problemType] = (statsFromFilteredLogs.byProblemType[log.problemType] || 0) + 1;
            });
            
            const submitterStatsFromAllLogs = { 
                [SubmitterType.Student]: 0, 
                [SubmitterType.Teacher]: 0, 
            };

            const genderStatsFromAllLogs = {
                [Gender.Male]: 0,
                [Gender.Female]: 0,
            };

            allLogs.forEach(log => {
                 if (log.submitterType in submitterStatsFromAllLogs) {
                    submitterStatsFromAllLogs[log.submitterType as SubmitterType.Student | SubmitterType.Teacher] += 1;
                 }
                 if (log.gender in genderStatsFromAllLogs) {
                    genderStatsFromAllLogs[log.gender as Gender] += 1;
                 }
            });

            setStats({
                total: statsFromFilteredLogs.total,
                byProblemType: statsFromFilteredLogs.byProblemType,
                bySubmitter: submitterStatsFromAllLogs,
                byGender: genderStatsFromAllLogs
            });

        } catch (e) {
            console.error("Failed to parse logs from localStorage", e);
        }
    }, [filter]);

    const sortedProblemTypes = (Object.entries(stats.byProblemType) as [ProblemType, number][])
        .sort((a, b) => b[1] - a[1]);
    
    const totalForPercentage = stats.total > 0 ? stats.total : 1;

    return (
        <div className="animate-fade-in space-y-10">
            <div className="text-center space-y-3">
                <h2 className="text-4xl font-black text-moe-dark flex items-center justify-center gap-3">
                    لوحة المعلومات <span className="text-moe-blue">📊</span>
                </h2>
                <p className="text-slate-500 max-w-lg mx-auto font-medium">نظرة عامة على المشاركات والرفاه النفسي في منصة "المرشد الذكي".</p>
            </div>
            
            <div className="max-w-sm mx-auto moe-card p-2 bg-white/50 backdrop-blur-sm">
                <select
                    id="submitter-filter"
                    name="submitter-filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as SubmitterType | 'All')}
                    className="w-full bg-transparent text-moe-dark text-sm font-bold rounded-2xl block p-4 shadow-none transition-all outline-none cursor-pointer"
                >
                    <option value="All">🌍 عرض جميع الفئات</option>
                    <option value={SubmitterType.Student}>🎓 {SubmitterType.Student}</option>
                    <option value={SubmitterType.Teacher}>👨‍🏫 {SubmitterType.Teacher}</option>
                </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="moe-card p-10 text-center bg-white relative overflow-hidden group border-b-8 border-b-moe-blue">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-moe-blue/5 rounded-bl-full -mr-16 -mt-16 transition-all duration-700 group-hover:scale-150 group-hover:bg-moe-blue/10"></div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">إجمالي المشاركات</h3>
                    <p className="text-7xl font-black text-moe-blue tabular-nums tracking-tighter">{stats.total}</p>
                    <div className="mt-6 inline-flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full text-[10px] font-black text-slate-400 uppercase">
                        <span className="w-1.5 h-1.5 bg-moe-blue rounded-full animate-pulse"></span>
                        {filter !== 'All' ? `الفئة: ${filter}` : 'جميع الفئات'}
                    </div>
                </div>

                <div className="moe-card p-10 bg-white border-b-8 border-b-moe-accent">
                     <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8 text-center">توزيع المشاركين</h3>
                     <div className="space-y-6">
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl transition-all hover:bg-moe-blue/5">
                            <div className="flex items-center gap-4">
                                <span className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm text-2xl">🎓</span>
                                <span className="font-black text-moe-dark">{SubmitterType.Student}</span>
                            </div>
                            <span className="text-2xl font-black text-moe-blue tabular-nums">{stats.bySubmitter[SubmitterType.Student]}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl transition-all hover:bg-moe-accent/5">
                            <div className="flex items-center gap-4">
                                <span className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm text-2xl">👨‍🏫</span>
                                <span className="font-black text-moe-dark">{SubmitterType.Teacher}</span>
                            </div>
                            <span className="text-2xl font-black text-moe-accent tabular-nums">{stats.bySubmitter[SubmitterType.Teacher]}</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 pt-2">
                            <div className="text-center p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">ذكر 👨</p>
                                <p className="text-2xl font-black text-blue-600 tabular-nums">{stats.byGender[Gender.Male]}</p>
                            </div>
                            <div className="text-center p-4 bg-pink-50/50 rounded-2xl border border-pink-100/50">
                                <p className="text-[10px] font-black text-pink-400 uppercase tracking-widest mb-1">أنثى 👩</p>
                                <p className="text-2xl font-black text-pink-600 tabular-nums">{stats.byGender[Gender.Female]}</p>
                            </div>
                        </div>
                     </div>
                </div>
                
                {sortedProblemTypes.length > 0 ? (
                    <div className="md:col-span-2 moe-card p-10 bg-white">
                        <div className="flex flex-col items-center mb-10">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">تصنيف القضايا</h3>
                            <p className="text-moe-dark font-bold">أكثر أنواع المشكلات والاقتراحات تكراراً</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-16 gap-y-8">
                            {sortedProblemTypes.map(([type, count]) => (
                                <div key={type} className="group">
                                    <div className="flex justify-between items-end mb-3">
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">نوع القضية</span>
                                            <span className="font-black text-moe-dark text-lg">{type}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-2xl font-black text-moe-blue tabular-nums">{count}</span>
                                            <span className="text-[10px] font-bold text-slate-300 block">بلاغ</span>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden p-1 shadow-inner">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 shadow-sm ${problemTypeColors[type]}`}
                                            style={{ width: `${(count / totalForPercentage) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="md:col-span-2 moe-card p-20 text-center bg-white/50 border-dashed border-2">
                        <div className="text-5xl mb-4 opacity-20">🍃</div>
                        <p className="text-slate-400 font-bold text-lg">لا توجد بيانات كافية للعرض حالياً</p>
                        <p className="text-slate-300 text-sm mt-2">ابدأ بإضافة أول بلاغ لتظهر الإحصائيات هنا</p>
                    </div>
                )}
            </div>

            <div className="flex justify-center pt-10">
                <button 
                    onClick={onStartForm} 
                    className="moe-button-primary px-12 py-6 text-xl group"
                >
                    <div className="bg-white/20 p-2 rounded-xl group-hover:rotate-90 transition-transform duration-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                    </div>
                    <span>إضافة بلاغ أو اقتراح جديد</span>
                </button>
            </div>
        </div>
    );
};

export default Dashboard;