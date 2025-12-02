import React, { useState } from 'react';

interface SecurityCheckProps {
  onVerified: () => void;
}

export const SecurityCheck: React.FC<SecurityCheckProps> = ({ onVerified }) => {
  const [isChecking, setIsChecking] = useState(false);

  const handleVerify = () => {
    setIsChecking(true);
    // Simulate network delay for verification
    setTimeout(() => {
      onVerified();
    }, 1500);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 max-w-md w-full mx-auto text-center">
      <div className="mb-4">
        <i className="fas fa-shield-alt text-4xl text-brand-600"></i>
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">Security Check</h3>
      <p className="text-slate-600 mb-6 text-sm">
        To prevent automated queries, please verify you are human to access the certificate details.
      </p>
      
      <button
        onClick={handleVerify}
        disabled={isChecking}
        className={`
          w-full py-3 px-4 rounded-md font-medium transition-all duration-200 flex items-center justify-center gap-2
          ${isChecking 
            ? 'bg-slate-100 text-slate-400 cursor-wait' 
            : 'bg-brand-600 hover:bg-brand-500 text-white shadow-md hover:shadow-lg'
          }
        `}
      >
        {isChecking ? (
          <>
            <i className="fas fa-circle-notch fa-spin"></i> Verifying...
          </>
        ) : (
          <>
            <i className="fas fa-check-circle"></i> I am human
          </>
        )}
      </button>
      
      <div className="mt-4 flex justify-center items-center gap-2 text-xs text-slate-400">
        <i className="fab fa-google"></i>
        <span>Protected by reCAPTCHA Enterprise</span>
      </div>
    </div>
  );
};