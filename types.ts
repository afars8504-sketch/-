
export enum SubmitterType {
  Student = 'طالب/طالبة',
  Teacher = 'معلم/معلمة',
}

export enum Gender {
  Male = 'ذكر',
  Female = 'أنثى',
}

export enum ProblemType {
  Academic = 'أكاديمية',
  Behavioral = 'سلوكية',
  Social = 'اجتماعية',
  Psychological = 'نفسية',
  Facilities = 'مرافق وتجهيزات',
  Administrative = 'إدارية',
  Suggestion = 'اقتراح تطويري',
  Other = 'أخرى',
}

export enum ImportanceLevel {
  High = 'عالية جداً',
  Medium = 'متوسطة',
  Low = 'منخفضة',
}

export enum Frequency {
  FirstTime = 'أول مرة',
  Occasionally = 'أحياناً',
  Frequently = 'بشكل متكرر',
}

export enum GradeLevel {
  Elementary = 'ابتدائي',
  Middle = 'متوسط',
  HighSchool = 'ثانوي',
}

export enum ExperienceLevel {
  LessThan2 = 'أقل من سنتين',
  TwoToFive = '2-5 سنوات',
  FiveToTen = '5-10 سنوات',
  MoreThan10 = 'أكثر من 10 سنوات',
}

export enum SubmissionStatus {
  Pending = 'قيد الانتظار',
  InProgress = 'جاري المعالجة',
  Resolved = 'تم الحل',
  Closed = 'مغلق',
}

export interface ProblemData {
  submitterType: SubmitterType;
  gender: Gender;
  problemType: ProblemType;
  problemCause: string;
  problemDescription: string;
  suggestedSolution: string;
  importance: ImportanceLevel;
  frequency: Frequency;
  difficultyLevel: number; // 1 to 5
  submitterContext?: GradeLevel | ExperienceLevel | string;
}

export interface SolutionDetail {
  title: string;
  description: string;
  steps: string[];
}

export interface AISolution {
  problemSummary: string;
  rootCauseAnalysis: string;
  solutionsForSubmitter: SolutionDetail[];
  solutionsForCommittee: SolutionDetail[];
}

export interface SubmissionLog extends ProblemData {
  id: string;
  timestamp: number;
  solution?: AISolution;
  status: SubmissionStatus;
}

export type View = 'dashboard' | 'form' | 'adminLogin' | 'adminDashboard';