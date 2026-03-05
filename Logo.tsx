
import React, { useState } from 'react';
import { SubmitterType, ProblemType, ImportanceLevel, Frequency, GradeLevel, ExperienceLevel, Gender } from '../types';
import type { ProblemData } from '../types';
import { analyzeProblem, assistWriting } from '../services/geminiService';
import SparklesIcon from './icons/SparklesIcon';
import ProgressBar from './ProgressBar';
import { problemTypeBorderColors, problemTypeRingColors } from '../constants';

interface ProblemFormProps {
  onSubmit: (data: ProblemData) => void;
  isLoading: boolean;
}

const difficultyLabels: { [key: number]: string } = {
  1: 'بسيطة جداً',
  2: 'بسيطة',
  3: 'متوسطة',
  4: 'صعبة',
  5: 'معقدة جداً',
};

const problemTypeDescriptions: Record<ProblemType, string> = {
    [ProblemType.Academic]: 'مثل: صعوبات التعلم، ضغط الواجبات، طرق التدريس.',
    [ProblemType.Behavioral]: 'مثل: التنمر، العنف، عدم الانضباط في الفصل.',
    [ProblemType.Social]: 'مثل: صعوبات تكوين الصداقات، العزلة، الشللية.',
    [ProblemType.Psychological]: 'مثل: القلق، التوتر، الإرهاق النفسي.',
    [ProblemType.Facilities]: 'مثل: نظافة الفصول، صيانة دورات المياه، جودة الأكل في المقصف.',
    [ProblemType.Administrative]: 'مثل: التعامل مع الإدارة، وضوح القوانين والتعليمات.',
    [ProblemType.Suggestion]: 'لديك فكرة لتحسين شيء ما في المدرسة؟ شاركنا بها هنا.',
    [ProblemType.Other]: 'أي مشكلة أخرى لا تندرج تحت التصنيفات السابقة.',
};

const quickPhrases: Record<ProblemType, string[]> = {
    [ProblemType.Academic]: ['صعوبة في فهم مادة معينة', 'ضغط كبير من الواجبات', 'تشتت الانتباه أثناء الحصص', 'عدم وضوح شرح المعلم', 'صعوبة في تنظيم وقت الدراسة', 'خوف من الاختبارات'],
    [ProblemType.Behavioral]: ['تعرضت للتنمر اللفظي', 'شاهدت مشاجرة بين طلاب', 'إزعاج مستمر داخل الفصل', 'عدم احترام القوانين المدرسية', 'تخريب لممتلكات المدرسة', 'سلوك غير لائق من زميل'],
    [ProblemType.Social]: ['أجد صعوبة في تكوين صداقات', 'أشعر بالوحدة في الفسحة', 'خلاف مع أحد الزملاء', 'استبعاد من الأنشطة الجماعية', 'شعور بعدم الانتماء للمجموعة', 'مشكلة في التعامل مع الزملاء'],
    [ProblemType.Psychological]: ['أشعر بتوتر شديد قبل الاختبارات', 'فقدان الرغبة في الدراسة', 'خوف من المشاركة الصفية', 'إرهاق نفسي مستمر', 'شعور بالإحباط أو الحزن', 'قلق من المستقبل الدراسي'],
    [ProblemType.Facilities]: ['المقصف يحتاج لتحسين الوجبات', 'دورات المياه تحتاج صيانة', 'الفصل يحتاج تكييف أفضل', 'الملاعب غير مجهزة جيداً', 'نقص في الكتب المدرسية', 'مشكلة في نظافة المدرسة'],
    [ProblemType.Administrative]: ['القوانين غير واضحة', 'صعوبة في التواصل مع الإدارة', 'تأخر في استلام الكتب', 'مشكلة في الجدول الدراسي', 'صعوبة في الحصول على تصريح', 'تعامل غير مرن من الإدارة'],
    [ProblemType.Suggestion]: ['فكرة لنادي مدرسي جديد', 'اقتراح لتحسين الفسحة', 'فكرة لمسابقة ثقافية', 'اقتراح لتطوير المكتبة', 'فكرة لرحلة مدرسية تعليمية', 'اقتراح لتطوير الحديقة المدرسية'],
    [ProblemType.Other]: ['موضوع خاص يحتاج سرية', 'مشكلة لم تذكر في القائمة', 'استفسار عام للإدارة', 'ملاحظة عامة عن البيئة المدرسية'],
};

const templates: Record<ProblemType, string> = {
    [ProblemType.Academic]: 'أواجه صعوبة في مادة [اسم المادة]، حيث أشعر أن [وصف الصعوبة]، مما أثر على [النتيجة]. أتمنى الحصول على مساعدة في [المطلوب].',
    [ProblemType.Behavioral]: 'أود الإبلاغ عن موقف حدث في [المكان]، حيث قام [الشخص/المجموعة] بـ [وصف السلوك]. هذا الموقف جعلني أشعر بـ [الشعور].',
    [ProblemType.Social]: 'أشعر ببعض الصعوبات في علاقاتي مع زملائي، وتحديداً في [الموقف/المكان]. أجد صعوبة في [وصف المشكلة]، وأرغب في نصيحة حول كيفية التعامل مع ذلك.',
    [ProblemType.Psychological]: 'في الآونة الأخيرة، بدأت أشعر بـ [الشعور/الحالة] خاصة عندما [الموقف/الزمان]. هذا الأمر يؤثر على [النشاط اليومي/الدراسة]، وأحتاج لتوجيه نفسي.',
    [ProblemType.Facilities]: 'أود لفت الانتباه إلى حالة [المرفق] في المدرسة، حيث يلاحظ أن [وصف المشكلة/النقص]. هذا الأمر يسبب [الضرر/الإزعاج] للطلاب.',
    [ProblemType.Administrative]: 'بخصوص [الموضوع الإداري]، أجد أن هناك [وصف المشكلة/الغموض]. أقترح أن يتم [الاقتراح] لتسهيل الإجراءات علينا.',
    [ProblemType.Suggestion]: 'لدي فكرة لتطوير [المجال/المكان] في مدرستنا، وهي عبارة عن [وصف الفكرة]. أعتقد أن هذا سيساعد في [الفائدة المتوقعة].',
    [ProblemType.Other]: 'أود طرح موضوع يتعلق بـ [الموضوع]، حيث أنني [وصف الحالة/المشكلة]. أرجو النظر في هذا الأمر وتقديم التوجيه المناسب.',
};

const emotions = ['😟 قلق', '😢 حزين', '😠 غاضب', '🤯 مشتت', '😴 مرهق', '😐 محايد', '🤔 محتار'];

// Profanity Filter Logic
const profanityList = [
    // Arabic - General Profanity & Insults
    'كلب', 'كلبه', 'زق', 'حيوان', 'حقير', 'حثالة', 'سفيه', 'وغد', 'قحبة', 
    'عاهرة', 'خنيث', 'منيوك', 'شرموط', 'داعرة', 'زبال', 'زباله', 'طيز', 
    'كس', 'لعين', 'ملعون', 'نذل', 'سافل', 'واطي', 'عرص', 'معرص', 'خرا',
    
    // English - General Profanity & Insults
    'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'dick', 'pussy', 'bastard',
    'damn', 'hell', 'whore', 'slut', 'idiot', 'stupid',
];

// Phrases to block (curses, hate speech)
const blockedPhrases = [
    'الله يلعنك', 
    'يلعن',
    'الله يحرقك',
    'يحرقك',
    'ان شاء الله تموت',
    'أتمنى تموت',
    'روح موت',
    'الى جهنم',
    'في الجحيم',
];

// Create regex for single words, allowing for separators
const createWordRegex = (word: string) => {
    const escapedWord = word.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    // Allow for various non-alphanumeric separators between letters
    const pattern = escapedWord.split('').join('[\\s/\\\\_\\.\\-!@#$%^&*()]*');
    return new RegExp(pattern, 'i');
};
const profanityWordRegexList = profanityList.map(createWordRegex);

const checkForProfanity = (text: string): boolean => {
    if (!text) return false;
    // Normalize text: remove diacritics (tashkeel), convert to lowercase for English
    const normalizedText = text.toLowerCase()
        .replace(/[\u064B-\u0652]/g, ""); // Removes Arabic diacritics

    // 1. Check for blocked phrases directly
    for (const phrase of blockedPhrases) {
        const normalizedPhrase = phrase.toLowerCase().replace(/[\u064B-\u0652]/g, "");
        if (normalizedText.includes(normalizedPhrase)) {
            return true;
        }
    }

    // 2. Check for individual profanity words using regex (handles disguised words)
    for (const regex of profanityWordRegexList) {
        if (regex.test(normalizedText)) {
            return true;
        }
    }

    return false;
};


const ProblemForm: React.FC<ProblemFormProps> = ({ onSubmit, isLoading }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ProblemData>({
    submitterType: SubmitterType.Student,
    gender: Gender.Male,
    problemType: ProblemType.Academic,
    problemCause: '',
    problemDescription: '',
    suggestedSolution: '',
    importance: ImportanceLevel.Medium,
    frequency: Frequency.Occasionally,
    difficultyLevel: 3,
    submitterContext: GradeLevel.Middle,
  });
  const [profanityError, setProfanityError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isAssisting, setIsAssisting] = useState(false);

  const startListening = (field: keyof ProblemData) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('عذراً، متصفحك لا يدعم خاصية التعرف على الصوت.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setFormData(prev => ({ ...prev, [field]: prev[field as keyof ProblemData] + ' ' + transcript }));
    };

    recognition.start();
  };

  const handleAssistWriting = async (field: 'problemDescription' | 'problemCause' | 'suggestedSolution') => {
    if (!formData[field].trim()) {
      setProfanityError('الرجاء كتابة بضع كلمات أولاً ليتمكن الذكاء الاصطناعي من مساعدتك.');
      return;
    }
    
    setIsAssisting(true);
    setProfanityError(null);
    try {
      const improvedText = await assistWriting(formData[field], formData.problemType);
      setFormData(prev => ({ ...prev, [field]: improvedText }));
    } catch (error) {
      console.error("Assistance error:", error);
    } finally {
      setIsAssisting(false);
    }
  };

  const steps = ['المعلومات الأساسية', 'تفاصيل المشكلة', 'تقييم الأثر', 'إرسال'];

  const handleNext = () => {
    if (currentStep === 2) {
      // Validation for empty fields
      if (!formData.problemDescription.trim() || !formData.problemCause.trim()) {
        setProfanityError('الرجاء كتابة تفاصيل المشكلة وسببها للمتابعة.');
        return;
      }

      // Profanity check before leaving step 2
      const hasProfanity = checkForProfanity(formData.problemDescription) || checkForProfanity(formData.problemCause) || checkForProfanity(formData.suggestedSolution);
      if (hasProfanity) {
        setProfanityError('تم اكتشاف كلمات غير لائقة. الرجاء تعديل النص للمتابعة.');
        return;
      }
    }
    setProfanityError(null);
    setCurrentStep(prev => Math.min(prev + 1, steps.length));
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };
  
  const handleFinalSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (profanityError) return;
      
      // Strict validation to prevent empty submissions
      if (!formData.problemDescription.trim() || !formData.problemCause.trim()) {
          setCurrentStep(2);
          setProfanityError('الرجاء كتابة تفاصيل المشكلة وسببها قبل الإرسال.');
          return;
      }
      
      onSubmit(formData);
  }

  const addQuickPhrase = (phrase: string) => {
      setFormData(prev => ({
          ...prev,
          problemDescription: prev.problemDescription ? `${prev.problemDescription}\n- ${phrase}` : `- ${phrase}`
      }));
  }

  const addEmotion = (emotion: string) => {
      setFormData(prev => ({
          ...prev,
          problemDescription: prev.problemDescription ? `${prev.problemDescription} (أشعر بـ ${emotion})` : `أشعر بـ ${emotion}`
      }));
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleRadioChange = (name: keyof ProblemData, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  }
  
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseInt(value, 10) }));
  }

  const handleContextChange = (value: GradeLevel | ExperienceLevel) => {
      setFormData(prev => ({ ...prev, submitterContext: value }));
  }

  const handleTypeChange = (value: SubmitterType) => {
    const newContext = value === SubmitterType.Student ? GradeLevel.Middle : ExperienceLevel.TwoToFive;
    setFormData(prev => ({
        ...prev,
        submitterType: value,
        submitterContext: newContext
    }));
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-10 animate-fade-in w-full">
            <div className="text-center space-y-3">
                <h3 className="text-2xl font-black text-moe-dark">أولاً، عرّفنا بنفسك 👤</h3>
                <p className="text-slate-400 font-bold">بياناتك مشفرة وسرية تمامًا 🛡️</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button type="button" onClick={() => handleTypeChange(SubmitterType.Student)} className={`p-8 rounded-[2rem] border-2 text-center transition-all duration-500 flex flex-col items-center gap-4 group ${formData.submitterType === SubmitterType.Student ? 'bg-moe-blue/5 border-moe-blue shadow-xl shadow-moe-blue/10' : 'bg-white border-slate-100 hover:border-moe-blue/30'}`}>
                    <span className="text-6xl transition-transform group-hover:scale-110 duration-500">🎓</span>
                    <p className="font-black text-moe-dark text-xl">طالب / طالبة</p>
                    <div className={`w-3 h-3 rounded-full transition-all ${formData.submitterType === SubmitterType.Student ? 'bg-moe-blue scale-125' : 'bg-slate-200'}`}></div>
                </button>
                <button type="button" onClick={() => handleTypeChange(SubmitterType.Teacher)} className={`p-8 rounded-[2rem] border-2 text-center transition-all duration-500 flex flex-col items-center gap-4 group ${formData.submitterType === SubmitterType.Teacher ? 'bg-moe-light-blue/5 border-moe-light-blue shadow-xl shadow-moe-light-blue/10' : 'bg-white border-slate-100 hover:border-moe-light-blue/30'}`}>
                    <span className="text-6xl transition-transform group-hover:scale-110 duration-500">👨‍🏫</span>
                    <p className="font-black text-moe-dark text-xl">معلم / معلمة</p>
                    <div className={`w-3 h-3 rounded-full transition-all ${formData.submitterType === SubmitterType.Teacher ? 'bg-moe-light-blue scale-125' : 'bg-slate-200'}`}></div>
                </button>
            </div>

            <div className="space-y-6">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block text-center">الجنس</label>
                <div className="flex justify-center gap-6">
                    <button 
                        type="button"
                        onClick={() => handleRadioChange('gender', Gender.Male)} 
                        className={`flex-1 max-w-[180px] py-4 rounded-2xl border-2 font-black transition-all duration-300 flex items-center justify-center gap-3 ${formData.gender === Gender.Male ? 'bg-moe-blue text-white border-moe-blue shadow-lg shadow-moe-blue/20' : 'bg-white text-slate-400 border-slate-100 hover:border-moe-blue/30'}`}
                    >
                        <span className="text-xl">👨</span>
                        <span>ذكر</span>
                    </button>
                    <button 
                        type="button"
                        onClick={() => handleRadioChange('gender', Gender.Female)} 
                        className={`flex-1 max-w-[180px] py-4 rounded-2xl border-2 font-black transition-all duration-300 flex items-center justify-center gap-3 ${formData.gender === Gender.Female ? 'bg-moe-light-blue text-white border-moe-light-blue shadow-lg shadow-moe-light-blue/20' : 'bg-white text-slate-400 border-slate-100 hover:border-moe-light-blue/30'}`}
                    >
                        <span className="text-xl">👩</span>
                        <span>أنثى</span>
                    </button>
                </div>
            </div>
            
             {formData.submitterType === SubmitterType.Student && (
                <div className="space-y-6">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block text-center">المرحلة الدراسية</label>
                    <div className="flex justify-center flex-wrap gap-4">
                        {Object.values(GradeLevel).map(level => (
                            <button key={level} onClick={() => handleContextChange(level)} className={`px-8 py-3 rounded-2xl border-2 font-black transition-all duration-300 ${formData.submitterContext === level ? 'bg-moe-dark text-white border-moe-dark shadow-lg' : 'bg-white text-slate-400 border-slate-100 hover:border-moe-dark/30'}`}>{level}</button>
                        ))}
                    </div>
                </div>
             )}
             
            {formData.submitterType === SubmitterType.Teacher && (
                <div className="space-y-6">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block text-center">سنوات الخبرة</label>
                    <div className="flex justify-center flex-wrap gap-4">
                         {Object.values(ExperienceLevel).map(level => (
                            <button key={level} onClick={() => handleContextChange(level)} className={`px-8 py-3 rounded-2xl border-2 font-black transition-all duration-300 ${formData.submitterContext === level ? 'bg-moe-blue text-white border-moe-blue shadow-lg' : 'bg-white text-slate-400 border-slate-100 hover:border-moe-blue/30'}`}>{level}</button>
                        ))}
                    </div>
                </div>
            )}
            
            <div className="space-y-6">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block text-center">نوع الموضوع</label>
                 <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                     {Object.values(ProblemType).map(type => (
                        <button 
                            key={type}
                            onClick={() => handleRadioChange('problemType', type)}
                            className={`p-4 rounded-2xl border-2 text-center transition-all duration-300 text-sm font-black ${formData.problemType === type ? `${problemTypeBorderColors[type]} ${problemTypeRingColors[type]} ring-4 ring-offset-4 scale-105 shadow-xl` : `bg-white border-slate-100 hover:border-slate-300`}`}
                        >
                            {type}
                        </button>
                     ))}
                 </div>
                 <div className="bg-moe-blue/5 p-6 rounded-[2rem] border border-moe-blue/10 text-center animate-fade-in">
                    <p className="text-moe-dark font-bold text-base leading-relaxed">{problemTypeDescriptions[formData.problemType]}</p>
                 </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-10 animate-fade-in w-full">
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <label htmlFor="problemDescription" className="text-sm font-black text-moe-dark uppercase tracking-widest">
                        اشرح المشكلة أو الاقتراح بالتفصيل 📝
                    </label>
                    <div className="flex gap-3">
                        <button 
                            type="button" 
                            onClick={() => startListening('problemDescription')}
                            className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all shadow-sm ${isListening ? 'bg-red-500 text-white animate-pulse shadow-red-200' : 'bg-white border-2 border-slate-100 text-moe-blue hover:border-moe-blue'}`}
                            title="تحدث بدلاً من الكتابة"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">بماذا تشعر؟ (اضغط للاختيار)</p>
                        <button 
                            type="button"
                            onClick={applyTemplate}
                            className="text-[10px] font-black text-moe-blue hover:text-moe-light-blue transition-colors flex items-center gap-1"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            استخدام قالب جاهز
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {emotions.map(e => (
                            <button 
                                key={e} 
                                type="button" 
                                onClick={() => addEmotion(e)} 
                                className="phrase-tag py-2.5 px-5 hover:scale-105 active:scale-95 transition-all"
                            >
                                {e}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">عبارات مساعدة سريعة:</p>
                    <div className="flex flex-wrap gap-3">
                        {quickPhrases[formData.problemType].map(p => (
                            <button 
                                key={p} 
                                type="button" 
                                onClick={() => addQuickPhrase(p)} 
                                className="phrase-tag py-2.5 px-5 bg-moe-blue/5 border-moe-blue/10 text-moe-blue hover:bg-moe-blue hover:text-white hover:scale-105 active:scale-95 transition-all"
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="relative group">
                    <textarea
                        id="problemDescription"
                        name="problemDescription"
                        rows={8}
                        value={formData.problemDescription}
                        onChange={handleChange}
                        className="moe-input w-full min-h-[220px] resize-none border-slate-200 text-slate-900 placeholder-slate-400 focus:border-moe-blue pr-6 pt-6"
                        placeholder="اكتب هنا أو استخدم العبارات المساعدة أعلاه..."
                        required
                    />
                    <button
                        type="button"
                        onClick={() => handleAssistWriting('problemDescription')}
                        disabled={isAssisting || !formData.problemDescription.trim()}
                        className={`absolute bottom-6 left-6 flex items-center gap-3 px-6 py-3 rounded-2xl text-sm font-black transition-all ${isAssisting ? 'bg-slate-100 text-slate-400' : 'bg-moe-blue text-white shadow-xl shadow-moe-blue/20 hover:bg-moe-light-blue active:scale-95'}`}
                    >
                        {isAssisting ? (
                            <div className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
                        ) : (
                            <SparklesIcon />
                        )}
                        <span>ساعدني في الصياغة ✨</span>
                    </button>
                </div>
            </div>
            
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <label htmlFor="problemCause" className="text-sm font-black text-moe-dark uppercase tracking-widest block">
                        برأيك، ما هو السبب الرئيسي؟ 🤔
                    </label>
                    <button 
                        type="button" 
                        onClick={() => startListening('problemCause')}
                        className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white border-2 border-slate-100 text-moe-blue hover:border-moe-blue'}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
                <div className="relative">
                    <textarea
                        id="problemCause"
                        name="problemCause"
                        rows={4}
                        value={formData.problemCause}
                        onChange={handleChange}
                        className="moe-input w-full min-h-[120px] resize-none border-slate-200 text-slate-900 placeholder-slate-400 focus:border-moe-blue pr-6 pt-6"
                        placeholder="مثال: أعتقد أن السبب هو عدم وجود رقابة كافية..."
                        required
                    />
                    <button
                        type="button"
                        onClick={() => handleAssistWriting('problemCause')}
                        disabled={isAssisting || !formData.problemCause.trim()}
                        className={`absolute bottom-4 left-4 flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${isAssisting ? 'bg-slate-100 text-slate-400' : 'bg-moe-blue text-white shadow-lg hover:bg-moe-light-blue active:scale-95'}`}
                    >
                        {isAssisting ? (
                            <div className="animate-spin h-3 w-3 border-2 border-white/30 border-t-white rounded-full" />
                        ) : (
                            <SparklesIcon />
                        )}
                        <span>ساعدني في الصياغة ✨</span>
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <label htmlFor="suggestedSolution" className="text-sm font-black text-moe-dark uppercase tracking-widest block">
                        هل لديك حل مقترح؟ (اختياري) ✨
                    </label>
                    <button 
                        type="button" 
                        onClick={() => startListening('suggestedSolution')}
                        className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white border-2 border-slate-100 text-moe-blue hover:border-moe-blue'}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
                <div className="relative">
                    <textarea
                        id="suggestedSolution"
                        name="suggestedSolution"
                        rows={4}
                        value={formData.suggestedSolution}
                        onChange={handleChange}
                        className="moe-input w-full min-h-[120px] resize-none border-slate-200 text-slate-900 placeholder-slate-400 focus:border-moe-blue pr-6 pt-6"
                        placeholder="مثال: أقترح وضع جدول نظافة يومي وتعليقه على الباب للمتابعة..."
                    />
                    <button
                        type="button"
                        onClick={() => handleAssistWriting('suggestedSolution')}
                        disabled={isAssisting || !formData.suggestedSolution.trim()}
                        className={`absolute bottom-4 left-4 flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${isAssisting ? 'bg-slate-100 text-slate-400' : 'bg-moe-blue text-white shadow-lg hover:bg-moe-light-blue active:scale-95'}`}
                    >
                        {isAssisting ? (
                            <div className="animate-spin h-3 w-3 border-2 border-white/30 border-t-white rounded-full" />
                        ) : (
                            <SparklesIcon />
                        )}
                        <span>ساعدني في الصياغة ✨</span>
                    </button>
                </div>
            </div>
             {profanityError && (
              <div className="bg-red-50 border-r-4 border-red-500 p-5 rounded-xl animate-shake">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">⚠️</span>
                    <p className="text-sm font-black text-red-700">{profanityError}</p>
                </div>
              </div>
            )}
          </div>
        );
      case 3:
        return (
          <div className="space-y-12 animate-fade-in w-full text-center">
            <div className="space-y-6">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block">مدى أهمية هذه المشكلة برأيك</label>
                <div className="flex justify-center flex-wrap gap-4">
                     {Object.values(ImportanceLevel).map(level => (
                        <button key={level} onClick={() => handleRadioChange('importance', level)} className={`px-8 py-3 rounded-2xl border-2 font-black transition-all duration-300 ${formData.importance === level ? 'bg-moe-blue text-white border-moe-blue shadow-xl shadow-moe-blue/20' : 'bg-white text-slate-400 border-slate-100 hover:border-moe-blue/30'}`}>{level}</button>
                     ))}
                </div>
            </div>
            <div className="space-y-6">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block">هل هذه المشكلة متكررة؟</label>
                <div className="flex justify-center flex-wrap gap-4">
                     {Object.values(Frequency).map(freq => (
                        <button key={freq} onClick={() => handleRadioChange('frequency', freq)} className={`px-8 py-3 rounded-2xl border-2 font-black transition-all duration-300 ${formData.frequency === freq ? 'bg-moe-accent text-white border-moe-accent shadow-xl shadow-moe-accent/20' : 'bg-white text-slate-400 border-slate-100 hover:border-moe-accent/30'}`}>{freq}</button>
                     ))}
                </div>
            </div>
             <div className="space-y-8">
               <label htmlFor="difficultyLevel" className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block">
                 ما مدى صعوبة التعامل معها حاليًا؟
               </label>
               <div className="flex items-center justify-center gap-8 max-w-lg mx-auto">
                   <span className="text-xs font-black text-slate-400 uppercase">بسيطة 😊</span>
                   <div className="flex-1 relative py-4">
                       <input
                         id="difficultyLevel"
                         type="range"
                         name="difficultyLevel"
                         min="1"
                         max="5"
                         value={formData.difficultyLevel}
                         onChange={handleSliderChange}
                         className="w-full h-4 bg-slate-100 rounded-full appearance-none cursor-pointer accent-moe-blue shadow-inner"
                       />
                   </div>
                   <span className="text-xs font-black text-slate-400 uppercase">معقدة 😟</span>
               </div>
               <div className="inline-block px-10 py-4 bg-moe-blue/5 rounded-[2rem] border border-moe-blue/10">
                 <p className="text-moe-blue font-black text-2xl">{difficultyLabels[formData.difficultyLevel]}</p>
               </div>
            </div>
          </div>
        );
       case 4:
        return (
            <div className="text-center animate-fade-in p-12 space-y-8 w-full">
                <div className="flex justify-center items-center">
                    <div className="p-10 bg-moe-blue/5 rounded-[3rem] text-moe-blue animate-float shadow-xl shadow-moe-blue/5 border border-white">
                        <SparklesIcon />
                    </div>
                </div>
                <div className="space-y-4">
                    <h2 className="text-4xl font-black text-moe-dark tracking-tighter">جاهز للتحليل الذكي؟ ✨</h2>
                    <p className="text-slate-500 max-w-xl mx-auto font-medium text-lg leading-relaxed">
                        شكرًا لك على مشاركتك القيمة. سيتم الآن إرسال بياناتك (بشكل سري تمامًا) إلى نظام الذكاء الاصطناعي لتحليلها وتقديم رؤى وحلول مقترحة وفق أنظمة وزارة التعليم. 🛡️
                    </p>
                </div>
            </div>
        )
      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleFinalSubmit} className="space-y-12">
      <ProgressBar currentStep={currentStep} steps={steps} />
      
      <div className="min-h-[500px] flex items-center justify-center bg-white/40 backdrop-blur-md p-10 rounded-[3rem] border border-white shadow-xl shadow-moe-blue/5">
        {renderStep()}
      </div>

      <div className="flex justify-between items-center gap-6">
        {currentStep > 1 && (
          <button
            type="button"
            onClick={handleBack}
            className="moe-button-secondary px-10 py-4"
          >
            الرجوع 🔙
          </button>
        )}
        {currentStep < steps.length ? (
          <button
            type="button"
            onClick={handleNext}
            className="moe-button-primary px-12 py-4 mr-auto flex items-center gap-3 group"
            disabled={(currentStep === 2 && (!formData.problemDescription || !formData.problemCause)) || isLoading}
          >
            <span>التالي</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transition-transform group-hover:translate-x-[-4px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
        ) : (
          <button
            type="submit"
            disabled={isLoading}
            className="moe-button-primary px-12 py-4 mr-auto flex items-center gap-4 bg-moe-blue hover:bg-moe-blue/90 shadow-2xl shadow-moe-blue/30"
          >
            {isLoading ? (
                <>
                    <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    <span>جاري الإرسال...</span>
                </>
            ) : (
                <>
                    <SparklesIcon />
                    <span>أرسل للتحليل الذكي</span>
                </>
            )}
          </button>
        )}
      </div>
    </form>
  );
};

export default ProblemForm;
