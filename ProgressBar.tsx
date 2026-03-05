
import React, { useState, useEffect } from 'react';
import { SubmissionStatus, ProblemType } from '../types';
import type { SubmissionLog, SolutionDetail } from '../types';
import { problemTypeColors, problemTypeBorderColors } from '../constants';
import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';

interface AdminDashboardProps {
  onLogout: () => void;
}

const DetailItem: React.FC<{ label: string; value: string | number | undefined }> = ({ label, value }) => (
    <div className="space-y-1">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">{label}</p>
        <p className="text-md text-moe-dark font-bold">{value || 'غير محدد'}</p>
    </div>
);

const AdminSolutionSection: React.FC<{ solutions: SolutionDetail[]; }> = ({ solutions }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {solutions.map((sol, index) => (
      <div key={index} className="p-6 border border-white bg-white/40 backdrop-blur-sm rounded-3xl shadow-sm hover:shadow-md transition-all">
        <h5 className="font-black text-moe-blue text-lg flex items-center gap-3">
            <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-xl bg-moe-blue text-white text-xs font-black">
                {index + 1}
            </span>
            {sol.title}
        </h5>
        <p className="mt-3 text-sm text-slate-600 font-medium leading-relaxed">{sol.description}</p>
        <div className="mt-4 space-y-2">
          {sol.steps.map((step, stepIndex) => (
            <div key={stepIndex} className="flex items-start gap-3 text-xs font-bold text-slate-500 bg-slate-50/50 p-2 rounded-lg border border-slate-100/50">
                <span className="text-moe-blue mt-0.5">•</span>
                <span>{step}</span>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const statusColors: Record<SubmissionStatus, string> = {
    [SubmissionStatus.Pending]: 'bg-amber-50 text-amber-700 border-amber-100',
    [SubmissionStatus.InProgress]: 'bg-blue-50 text-blue-700 border-blue-100',
    [SubmissionStatus.Resolved]: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    [SubmissionStatus.Closed]: 'bg-slate-50 text-slate-700 border-slate-100',
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
    const [submissions, setSubmissions] = useState<SubmissionLog[]>([]);
    const [filteredSubmissions, setFilteredSubmissions] = useState<SubmissionLog[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);

    const loadSubmissions = () => {
        try {
            const logs: SubmissionLog[] = JSON.parse(localStorage.getItem('submissionLogs') || '[]');
            logs.sort((a, b) => b.timestamp - a.timestamp);
            setSubmissions(logs);
        } catch (e) {
            console.error("Failed to parse logs from localStorage", e);
            setSubmissions([]);
        }
    };

    useEffect(() => {
        loadSubmissions();
    }, []);

    const updateStatus = (id: string, newStatus: SubmissionStatus) => {
        const updatedSubmissions = submissions.map(sub => 
            sub.id === id ? { ...sub, status: newStatus } : sub
        );
        setSubmissions(updatedSubmissions);
        localStorage.setItem('submissionLogs', JSON.stringify(updatedSubmissions));
    };

    useEffect(() => {
        const lowercasedQuery = searchQuery.toLowerCase().trim();
        if (!lowercasedQuery) {
            setFilteredSubmissions(submissions);
            return;
        }
        
        const filtered = submissions.filter(sub => {
            return (
                sub.problemDescription.toLowerCase().includes(lowercasedQuery) ||
                sub.submitterType.toLowerCase().includes(lowercasedQuery) ||
                sub.problemType.toLowerCase().includes(lowercasedQuery)
            );
        });
        setFilteredSubmissions(filtered);
    }, [searchQuery, submissions]);


    const toggleSubmission = (id: string) => {
        setActiveSubmissionId(prevId => (prevId === id ? null : id));
    };

    const generateReport = async () => {
        const stats = {
            total: submissions.length,
            byType: submissions.reduce((acc, sub) => {
                acc[sub.problemType] = (acc[sub.problemType] || 0) + 1;
                return acc;
            }, {} as Record<string, number>),
            byStatus: submissions.reduce((acc, sub) => {
                const status = sub.status || SubmissionStatus.Pending;
                acc[status] = (acc[status] || 0) + 1;
                return acc;
            }, {} as Record<string, number>),
        };

        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        text: "تقرير منصة المرشد الذكي (EduMentor AI)",
                        heading: HeadingLevel.HEADING_1,
                        alignment: AlignmentType.CENTER,
                        bidirectional: true,
                    }),
                    new Paragraph({
                        text: `تاريخ التقرير: ${new Date().toLocaleDateString('ar-SA')}`,
                        alignment: AlignmentType.CENTER,
                        bidirectional: true,
                    }),
                    new Paragraph({ text: "", spacing: { before: 200, after: 200 } }),
                    
                    new Paragraph({
                        text: "إحصائيات عامة",
                        heading: HeadingLevel.HEADING_2,
                        bidirectional: true,
                    }),
                    new Paragraph({
                        text: `إجمالي الحالات: ${stats.total}`,
                        bidirectional: true,
                    }),
                    
                    new Paragraph({ text: "", spacing: { before: 200 } }),
                    new Paragraph({
                        text: "تحليل الحالات حسب النوع:",
                        heading: HeadingLevel.HEADING_3,
                        bidirectional: true,
                    }),
                    ...Object.entries(stats.byType).map(([type, count]) => 
                        new Paragraph({
                            text: `${type}: ${count} حالة`,
                            bidirectional: true,
                            bullet: { level: 0 }
                        })
                    ),

                    new Paragraph({ text: "", spacing: { before: 400 } }),
                    new Paragraph({
                        text: "تفاصيل الحالات الواردة",
                        heading: HeadingLevel.HEADING_2,
                        bidirectional: true,
                    }),

                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "التاريخ", bold: true })], bidirectional: true })] }),
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "النوع", bold: true })], bidirectional: true })] }),
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "المقدم", bold: true })], bidirectional: true })] }),
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "الوصف", bold: true })], bidirectional: true })] }),
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "الحالة", bold: true })], bidirectional: true })] }),
                                ],
                            }),
                            ...submissions.map(sub => new TableRow({
                                children: [
                                    new TableCell({ children: [new Paragraph({ text: new Date(sub.timestamp).toLocaleDateString('ar-SA'), bidirectional: true })] }),
                                    new TableCell({ children: [new Paragraph({ text: sub.problemType, bidirectional: true })] }),
                                    new TableCell({ children: [new Paragraph({ text: sub.submitterType, bidirectional: true })] }),
                                    new TableCell({ children: [new Paragraph({ text: sub.problemDescription.substring(0, 50) + "...", bidirectional: true })] }),
                                    new TableCell({ children: [new Paragraph({ text: sub.status || SubmissionStatus.Pending, bidirectional: true })] }),
                                ],
                            })),
                        ],
                    }),
                ],
            }],
        });

        const blob = await Packer.toBlob(doc);
        saveAs(blob, `EduMentor_Report_${new Date().toISOString().split('T')[0]}.docx`);
    };

    const stats = {
        total: submissions.length,
        pending: submissions.filter(s => !s.status || s.status === SubmissionStatus.Pending).length,
        resolved: submissions.filter(s => s.status === SubmissionStatus.Resolved).length,
        mostCommonType: (Object.entries(
            submissions.reduce((acc, s) => {
                acc[s.problemType] = (acc[s.problemType] || 0) + 1;
                return acc;
            }, {} as Record<string, number>)
        ) as [string, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] || 'لا يوجد'
    };

    return (
        <div className="animate-fade-in w-full space-y-12 pb-20">
            <header className="flex flex-col sm:flex-row items-center justify-between gap-8 pb-10 border-b border-white/40">
                <div className="text-center sm:text-right space-y-2">
                    <h1 className="text-4xl font-black text-moe-dark tracking-tighter">لوحة تحكم المشرفين 🛡️</h1>
                    <p className="text-slate-500 font-bold text-lg">إدارة وتحليل البلاغات الواردة للمدرسة</p>
                </div>
                <div className="flex flex-wrap justify-center gap-4">
                    <button
                        onClick={generateReport}
                        className="moe-button-primary bg-emerald-600 hover:bg-emerald-700 px-8 py-3 text-sm flex items-center gap-3 shadow-xl shadow-emerald-600/20"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        تصدير تقرير Word
                    </button>
                    <button
                        onClick={onLogout}
                        className="moe-button-secondary bg-red-50 text-red-600 border-red-100 hover:bg-red-100 px-8 py-3 text-sm font-black"
                    >
                        تسجيل الخروج
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="moe-card p-8 bg-white/60 backdrop-blur-sm border-white flex flex-col items-center text-center shadow-2xl shadow-moe-blue/5">
                    <div className="p-4 bg-moe-blue/5 rounded-2xl mb-4 text-moe-blue">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">إجمالي الحالات</p>
                    <p className="text-4xl font-black text-moe-blue mt-1">{stats.total}</p>
                </div>
                <div className="moe-card p-8 bg-white/60 backdrop-blur-sm border-white flex flex-col items-center text-center shadow-2xl shadow-moe-blue/5">
                    <div className="p-4 bg-amber-50 rounded-2xl mb-4 text-amber-500">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">قيد الانتظار</p>
                    <p className="text-4xl font-black text-amber-500 mt-1">{stats.pending}</p>
                </div>
                <div className="moe-card p-8 bg-white/60 backdrop-blur-sm border-white flex flex-col items-center text-center shadow-2xl shadow-moe-blue/5">
                    <div className="p-4 bg-emerald-50 rounded-2xl mb-4 text-emerald-500">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">تم الحل</p>
                    <p className="text-4xl font-black text-emerald-500 mt-1">{stats.resolved}</p>
                </div>
                <div className="moe-card p-8 bg-white/60 backdrop-blur-sm border-white flex flex-col items-center text-center shadow-2xl shadow-moe-blue/5">
                    <div className="p-4 bg-moe-accent/5 rounded-2xl mb-4 text-moe-accent">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.99 7.99 0 0120 13a7.98 7.98 0 01-2.343 5.657z" /></svg>
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">الأكثر شيوعاً</p>
                    <p className="text-xl font-black text-moe-dark mt-1 truncate w-full">{stats.mostCommonType}</p>
                </div>
            </div>

            <div className="bg-white/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-white flex flex-wrap gap-8 justify-center items-center shadow-xl shadow-moe-blue/5">
                <p className="text-[10px] font-black text-moe-blue uppercase tracking-[0.2em]">دليل الحالات:</p>
                <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-amber-500 shadow-lg shadow-amber-500/50"></span>
                    <span className="text-xs font-black text-slate-500">قيد الانتظار: بلاغ جديد</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50"></span>
                    <span className="text-xs font-black text-slate-500">قيد المعالجة: يتم العمل عليه</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50"></span>
                    <span className="text-xs font-black text-slate-500">تم الحل: تم التنفيذ بنجاح</span>
                </div>
            </div>

            <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-6">
                    <svg className="w-6 h-6 text-slate-300 group-focus-within:text-moe-blue transition-colors" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </span>
                <input
                    type="text"
                    placeholder="ابحث بالوصف، نوع المشكلة، أو مقدم البلاغ..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-16 pr-8 py-6 bg-white/60 backdrop-blur-sm border-2 border-white rounded-[2.5rem] shadow-2xl shadow-moe-blue/5 focus:outline-none focus:ring-4 focus:ring-moe-blue/10 focus:border-moe-blue transition-all outline-none text-moe-dark font-bold text-lg placeholder-slate-300"
                />
            </div>

            <main>
                {filteredSubmissions.length > 0 ? (
                    <div className="space-y-8">
                        {filteredSubmissions.map((sub) => (
                            <div key={sub.id} className={`moe-card bg-white/60 backdrop-blur-sm overflow-hidden border border-white border-r-8 ${problemTypeBorderColors[sub.problemType] || 'border-r-slate-300'} shadow-2xl shadow-moe-blue/5 transition-all`}>
                                <button onClick={() => toggleSubmission(sub.id)} className="w-full text-right p-8 focus:outline-none group">
                                    <div className="flex flex-wrap justify-between items-center gap-6">
                                        <div className="flex items-center gap-6">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${problemTypeColors[sub.problemType] || 'bg-slate-400'}`}>
                                                <span className="text-2xl">📋</span>
                                            </div>
                                            <div className="text-right space-y-1">
                                                <div className="flex items-center gap-3">
                                                    <p className="font-black text-moe-dark text-xl tracking-tight">{sub.submitterType}</p>
                                                    <span className={`px-3 py-1 text-[10px] font-black rounded-full text-white uppercase tracking-widest ${problemTypeColors[sub.problemType] || 'bg-slate-400'}`}>
                                                        {sub.problemType}
                                                    </span>
                                                </div>
                                                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.1em]">{sub.gender} • {sub.educationLevel}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-8">
                                           <span className={`px-5 py-2 text-xs font-black rounded-2xl border shadow-sm ${statusColors[sub.status || SubmissionStatus.Pending]}`}>
                                                {sub.status || SubmissionStatus.Pending}
                                           </span>
                                           <div className="text-left">
                                               <p className="text-xs font-black text-slate-400 uppercase tracking-widest">التاريخ</p>
                                               <p className="text-sm font-bold text-moe-dark mt-0.5">
                                                    {new Date(sub.timestamp).toLocaleString('ar-SA')}
                                               </p>
                                           </div>
                                           <div className={`p-3 rounded-2xl bg-white border border-slate-50 text-slate-400 transition-all duration-500 shadow-sm ${activeSubmissionId === sub.id ? 'rotate-180 border-moe-blue/30 text-moe-blue shadow-md' : ''}`}>
                                                <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                                           </div>
                                        </div>
                                    </div>
                                </button>
                                {activeSubmissionId === sub.id && (
                                    <div className="border-t border-white/40 p-10 space-y-12 animate-fade-in bg-white/20">
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                            <div className="space-y-6">
                                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 bg-moe-blue rounded-full"></span>
                                                    وصف المشكلة/الاقتراح
                                                </h4>
                                                <div className="bg-white/60 backdrop-blur-sm p-8 rounded-[2.5rem] text-moe-dark font-medium text-lg leading-relaxed whitespace-pre-wrap border border-white shadow-inner">
                                                    {sub.problemDescription}
                                                </div>
                                            </div>
                                            <div className="space-y-6">
                                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 bg-moe-light-blue rounded-full"></span>
                                                    تحليل الأسباب والحلول
                                                </h4>
                                                <div className="space-y-4">
                                                    <div className="p-6 bg-moe-blue/5 rounded-3xl border border-white shadow-sm">
                                                        <p className="text-[10px] font-black text-moe-blue uppercase tracking-[0.1em] mb-2">السبب من وجهة نظر المقدم:</p>
                                                        <p className="text-md text-moe-dark font-bold leading-relaxed">{sub.problemCause || 'لم يذكر'}</p>
                                                    </div>
                                                    {sub.suggestedSolution && (
                                                        <div className="p-6 bg-moe-light-blue/5 rounded-3xl border border-white shadow-sm">
                                                            <p className="text-[10px] font-black text-moe-light-blue uppercase tracking-[0.1em] mb-2">الحل المقترح من المقدم:</p>
                                                            <p className="text-md text-moe-dark font-bold leading-relaxed">{sub.suggestedSolution}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 p-10 bg-white/40 backdrop-blur-sm rounded-[3rem] border border-white shadow-xl shadow-moe-blue/5">
                                            <DetailItem label="الأهمية" value={sub.importance} />
                                            <DetailItem label="التكرار" value={sub.frequency} />
                                            <DetailItem label="مستوى الصعوبة" value={`${sub.difficultyLevel}/5`} />
                                            <DetailItem label="سياق المقدم" value={sub.submitterContext} />
                                            <div className="col-span-2 md:col-span-1 space-y-2">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">تحديث الحالة</p>
                                                <select 
                                                    value={sub.status || SubmissionStatus.Pending}
                                                    onChange={(e) => updateStatus(sub.id, e.target.value as SubmissionStatus)}
                                                    className="w-full text-xs font-black p-3 rounded-xl border border-slate-100 bg-white shadow-sm focus:ring-4 focus:ring-moe-blue/10 focus:border-moe-blue outline-none transition-all cursor-pointer"
                                                >
                                                    {Object.values(SubmissionStatus).map(status => (
                                                        <option key={status} value={status}>{status}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        {sub.solution && (
                                          <div className="space-y-10 pt-12 border-t border-white/40">
                                              <div className="flex items-center gap-4">
                                                 <div className="p-4 bg-moe-blue/10 rounded-[1.5rem] text-moe-blue shadow-lg shadow-moe-blue/5">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                                                 </div>
                                                 <div className="space-y-1">
                                                     <h4 className="text-3xl font-black text-moe-dark tracking-tight">تحليل الذكاء الاصطناعي</h4>
                                                     <p className="text-slate-400 font-bold text-sm">رؤى وحلول مقترحة بناءً على الأنظمة التعليمية</p>
                                                 </div>
                                              </div>
                                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                <div className="space-y-3">
                                                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">ملخص المشكلة</h5>
                                                    <div className="text-md text-moe-dark bg-white/60 backdrop-blur-sm p-6 rounded-3xl border border-white shadow-sm leading-relaxed font-medium">{sub.solution.problemSummary}</div>
                                                </div>
                                                <div className="space-y-3">
                                                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">تحليل الأسباب الجذرية</h5>
                                                    <div className="text-md text-moe-dark bg-white/60 backdrop-blur-sm p-6 rounded-3xl border border-white shadow-sm leading-relaxed font-medium">{sub.solution.rootCauseAnalysis}</div>
                                                </div>
                                              </div>
                                               {sub.solution.solutionsForCommittee && sub.solution.solutionsForCommittee.length > 0 && (
                                                <div className="space-y-6 pt-4">
                                                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                                      <span className="w-1.5 h-1.5 bg-moe-blue rounded-full"></span>
                                                      مقترحات للجنة المختصة
                                                  </h5>
                                                  <AdminSolutionSection solutions={sub.solution.solutionsForCommittee} />
                                                </div>
                                              )}
                                          </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="moe-card p-32 text-center bg-white/40 backdrop-blur-sm border-dashed border-4 border-white rounded-[4rem] shadow-2xl shadow-moe-blue/5">
                        <div className="p-8 bg-white rounded-[2.5rem] w-28 h-28 flex items-center justify-center mx-auto mb-8 shadow-xl shadow-moe-blue/5 border border-slate-50">
                            <svg className="h-12 w-12 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                               <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                         <h3 className="text-3xl font-black text-moe-dark mb-4 tracking-tight">
                           {searchQuery ? 'لا توجد نتائج مطابقة لبحثك' : 'لا توجد بلاغات حتى الآن'}
                        </h3>
                        <p className="text-slate-400 font-bold text-lg max-w-md mx-auto leading-relaxed">
                           {searchQuery ? 'جرّب استخدام كلمات مفتاحية مختلفة للعثور على ما تبحث عنه.' : 'عندما يتم تقديم بلاغ جديد، سيظهر هنا بشكل آمن ومنظم للبدء في معالجته.'}
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;