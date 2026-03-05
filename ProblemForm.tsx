
import React from 'react';

interface ProgressBarProps {
  currentStep: number;
  steps: string[];
}

const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep, steps }) => {
  return (
    <div className="mb-12">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isActive = stepNumber === currentStep;

          return (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center text-center flex-1">
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-2xl border-2 transition-all duration-500 shadow-sm ${
                    isActive ? 'bg-moe-green border-moe-green text-white scale-110 shadow-moe-green/30' : 
                    isCompleted ? 'bg-moe-teal/10 border-moe-teal text-moe-teal' : 
                    'bg-white border-slate-100 text-slate-300'
                  }`}
                >
                  {isCompleted ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                  ) : (
                    <span className="font-black text-lg">{stepNumber}</span>
                  )}
                </div>
                <p className={`mt-3 text-xs sm:text-sm font-bold transition-colors duration-300 ${
                  isActive ? 'text-moe-dark' : isCompleted ? 'text-moe-teal' : 'text-slate-300'
                }`}>{step}</p>
              </div>
              {stepNumber < steps.length && (
                <div className={`flex-auto h-1 rounded-full mx-2 transition-colors duration-500 ${
                    isCompleted ? 'bg-moe-teal' : 'bg-slate-100'
                }`}></div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressBar;