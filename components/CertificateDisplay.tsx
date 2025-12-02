import React from 'react';
import { Certificate } from '../types';

interface CertificateDisplayProps {
  certificate: Certificate;
}

export const CertificateDisplay: React.FC<CertificateDisplayProps> = ({ certificate }) => {
  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in-up">
      {/* Verification Status Banner */}
      <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6 rounded-r-md shadow-sm flex items-start justify-between">
        <div className="flex">
          <div className="flex-shrink-0">
            <i className="fas fa-check-circle text-green-500 text-xl"></i>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">Certificate Verified</h3>
            <div className="mt-1 text-sm text-green-700">
              <p>This certificate ID <strong>{certificate.id}</strong> is authentic and active.</p>
            </div>
          </div>
        </div>
        <div className="hidden sm:block">
           <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
             Official Record
           </span>
        </div>
      </div>

      {/* Digital Certificate Card */}
      <div className="bg-white certificate-pattern border border-slate-200 shadow-xl rounded-lg overflow-hidden relative print:shadow-none print:border-none">
        
        {/* Top Decorative Bar */}
        <div className="h-2 bg-gradient-to-r from-brand-500 to-indigo-600"></div>

        <div className="p-8 md:p-12 text-center relative z-10">
          {/* Logo Watermark (Simulated) */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
             <i className="fas fa-certificate text-9xl"></i>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 tracking-tight">Certificate of Internship</h1>
            <p className="text-slate-500 mt-2 uppercase tracking-widest text-xs font-semibold">Awarded by {certificate.issuer.organization}</p>
          </div>

          <div className="mb-8">
            <p className="text-slate-600 italic mb-4">This certifies that</p>
            <h2 className="text-2xl md:text-3xl font-bold text-brand-900 border-b-2 border-slate-100 inline-block pb-2 px-8">
              {certificate.recipientName}
            </h2>
          </div>

          <div className="max-w-2xl mx-auto text-slate-700 leading-relaxed mb-8">
            <p>
              Has successfully completed the <strong>{certificate.role}</strong> program at {certificate.issuer.organization}.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Duration: {certificate.duration}
            </p>
            <p className="mt-4 text-sm bg-slate-50 p-4 rounded-md border border-slate-100 inline-block text-left w-full">
              <strong>Performance Summary:</strong> {certificate.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 text-left max-w-2xl mx-auto">
             <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Skills Acquired</p>
                <div className="flex flex-wrap gap-2">
                  {certificate.skills.map(skill => (
                    <span key={skill} className="px-2 py-1 bg-brand-50 text-brand-700 text-xs rounded-md border border-brand-100">
                      {skill}
                    </span>
                  ))}
                </div>
             </div>
             <div className="flex flex-col justify-end">
                <div className="border-t border-slate-300 pt-4 mt-auto">
                  <div className="font-dancing-script text-xl text-slate-800 mb-1 font-serif italic">
                    {certificate.issuer.name}
                  </div>
                  <p className="text-xs font-bold text-slate-900 uppercase">{certificate.issuer.name}</p>
                  <p className="text-xs text-slate-500">{certificate.issuer.title}, {certificate.issuer.organization}</p>
                </div>
             </div>
          </div>
          
          <div className="mt-12 flex justify-between items-end border-t border-slate-100 pt-6">
            <div className="text-left">
              <p className="text-xs text-slate-400">Certificate ID</p>
              <p className="font-mono text-sm text-slate-600">{certificate.id}</p>
            </div>
             <div className="text-right">
              <p className="text-xs text-slate-400">Issue Date</p>
              <p className="text-sm text-slate-600">{certificate.issueDate}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 text-center">
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 text-slate-600 hover:text-brand-600 transition-colors">
          <i className="fas fa-print"></i> Print Certificate
        </button>
      </div>
    </div>
  );
};