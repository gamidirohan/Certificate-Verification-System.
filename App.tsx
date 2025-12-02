import React, { useState, useEffect } from 'react';
import { ViewState, Certificate } from './types';
import { verifyCertificateId, generateNewCertificateId } from './services/gemini';
import { CertificateDisplay } from './components/CertificateDisplay';
import { SecurityCheck } from './components/SecurityCheck';
import { QRScanner } from './components/QRScanner';

const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>(ViewState.HOME);
  const [certId, setCertId] = useState('');
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [securityPassed, setSecurityPassed] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  // Check URL params on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    if (idParam) {
      setCertId(idParam);
      setViewState(ViewState.VERIFYING);
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certId.trim()) return;
    
    // Update URL without reload to support sharing
    const url = new URL(window.location.href);
    url.searchParams.set('id', certId);
    window.history.pushState({}, '', url);

    setViewState(ViewState.VERIFYING);
    setSecurityPassed(false); // Reset security for new search
    setError(null);
  };

  const handleQRScan = (data: string) => {
    // Attempt to extract ID if the scanned data is a full URL
    let extractedId = data;
    try {
        const urlObj = new URL(data);
        const idParam = urlObj.searchParams.get('id');
        if (idParam) {
            extractedId = idParam;
        }
    } catch (e) {
        // Not a valid URL, assume it is just the ID string
        extractedId = data;
    }

    setCertId(extractedId);
    setShowScanner(false);
  };

  const executeVerification = async () => {
    try {
      setError(null);
      const data = await verifyCertificateId(certId);
      if (data) {
        setCertificate(data);
        setViewState(ViewState.RESULT);
      } else {
        setError(`No active certificate found for ID: ${certId}`);
        setViewState(ViewState.HOME);
      }
    } catch (err) {
      setError("An unexpected error occurred during verification.");
      setViewState(ViewState.HOME);
    }
  };

  const handleAdminGenerate = async () => {
    // Only for demo purposes
    const id = await generateNewCertificateId();
    setCertId(id);
    setViewState(ViewState.VERIFYING);
    // Auto-pass security for the issuer
    setSecurityPassed(true);
    // Trigger verify immediately
    setTimeout(() => {
        const url = new URL(window.location.href);
        url.searchParams.set('id', id);
        window.history.pushState({}, '', url);
        // We call verify, which will generate a fresh cert via Gemini because the ID is new
        verifyCertificateId(id).then(data => {
            if(data) {
                setCertificate(data);
                setViewState(ViewState.RESULT);
            }
        });
    }, 500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 relative">
      {/* Scanner Modal */}
      {showScanner && (
          <QRScanner 
            onScan={handleQRScan} 
            onClose={() => setShowScanner(false)} 
          />
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => {
                setViewState(ViewState.HOME);
                setCertId('');
                setCertificate(null);
                window.history.pushState({}, '', window.location.pathname);
            }}>
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
                <i className="fas fa-graduation-cap"></i>
              </div>
              <span className="font-bold text-xl text-slate-900 tracking-tight">ApplyBee<span className="text-brand-600">Verify</span></span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-slate-500 hover:text-slate-900 text-sm font-medium">Support</a>
              <a href="#" className="text-slate-500 hover:text-slate-900 text-sm font-medium">Internship Program</a>
            </nav>
            <div className="flex items-center">
                <button onClick={handleAdminGenerate} className="text-xs text-slate-400 hover:text-brand-600 underline">
                    Generate Demo Cert
                </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 sm:p-6">
        
        {viewState === ViewState.HOME && (
          <div className="w-full max-w-lg space-y-8 animate-fade-in-up">
            <div className="text-center">
              <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Verify Credential
              </h1>
              <p className="mt-3 text-lg text-slate-500">
                Verify the authenticity of an ApplyBee AI internship certificate by entering the unique Certificate ID.
              </p>
            </div>

            <div className="bg-white py-8 px-4 shadow-lg rounded-xl sm:px-10 border border-slate-100">
              <form className="space-y-6" onSubmit={handleSearch}>
                <div>
                  <label htmlFor="certId" className="block text-sm font-medium text-slate-700">
                    Certificate ID
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fas fa-search text-slate-400"></i>
                    </div>
                    <input
                      type="text"
                      name="certId"
                      id="certId"
                      className="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 pr-12 sm:text-sm border-slate-300 rounded-md py-3"
                      placeholder="e.g. CERT-8821-XJY"
                      value={certId}
                      onChange={(e) => setCertId(e.target.value)}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                        <button 
                            type="button"
                            onClick={() => setShowScanner(true)}
                            className="p-2 text-slate-400 hover:text-brand-600 transition-colors focus:outline-none"
                            title="Scan QR Code"
                        >
                             <i className="fas fa-qrcode text-lg"></i>
                        </button>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="rounded-md bg-red-50 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <i className="fas fa-exclamation-circle text-red-400"></i>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800">Verification Failed</h3>
                        <div className="mt-2 text-sm text-red-700">
                          <p>{error}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <button
                    type="submit"
                    disabled={!certId}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Verify Certificate
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewState === ViewState.VERIFYING && (
          <div className="w-full max-w-md">
             {!securityPassed ? (
                <SecurityCheck onVerified={() => {
                    setSecurityPassed(true);
                    executeVerification();
                }} />
             ) : (
                <div className="text-center py-12">
                     <i className="fas fa-circle-notch fa-spin text-4xl text-brand-500 mb-4"></i>
                     <p className="text-slate-600 font-medium">Accessing Verification Ledger...</p>
                </div>
             )}
          </div>
        )}

        {viewState === ViewState.RESULT && certificate && (
          <div className="w-full">
            <div className="mb-6 max-w-4xl mx-auto flex justify-between items-center">
                 <button 
                   onClick={() => {
                       setViewState(ViewState.HOME);
                       setCertId('');
                       setCertificate(null);
                       setSecurityPassed(false);
                       window.history.pushState({}, '', window.location.pathname);
                   }}
                   className="text-slate-500 hover:text-brand-600 font-medium flex items-center gap-2"
                 >
                   <i className="fas fa-arrow-left"></i> Verify Another
                 </button>
            </div>
            <CertificateDisplay certificate={certificate} />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-slate-400">
            &copy; {new Date().getFullYear()} ApplyBee AI. All rights reserved.
          </p>
          <div className="mt-2 text-center text-xs text-slate-300">
             Verification ID: {new Date().getTime().toString(16)} • Secure SSL Encryption
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;