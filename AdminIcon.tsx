
import React from 'react';

const Logo: React.FC = () => {
  return (
    <div className="flex items-center space-x-2" style={{ direction: 'ltr' }}>
      <svg width="220" height="48" viewBox="0 0 220 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#6366F1' /* indigo-500 */, stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#A855F7' /* purple-500 */, stopOpacity: 1 }} />
          </linearGradient>
        </defs>
        <text
          x="48"
          y="34"
          fontFamily="Tajawal, sans-serif"
          fontSize="28"
          fontWeight="bold"
          fill="url(#logoGradient)"
        >
          المرشد الذكي
        </text>
        <path
          d="M32 13.3333C32 10.3878 29.6122 8 26.6667 8C23.7212 8 21.3333 10.3878 21.3333 13.3333V24H10.6667V18.6667C10.6667 15.7212 8.27883 13.3333 5.33333 13.3333C2.38783 13.3333 0 15.7212 0 18.6667V34.6667C0 37.6122 2.38783 40 5.33333 40C8.27883 40 10.6667 37.6122 10.6667 34.6667V29.3333H21.3333V34.6667C21.3333 37.6122 23.7212 40 26.6667 40C29.6122 40 32 37.6122 32 34.6667V13.3333Z"
          fill="url(#logoGradient)"
        />
      </svg>
    </div>
  );
};

export default Logo;