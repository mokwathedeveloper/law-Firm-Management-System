'use client';
import { FileText, ShieldAlert, Gavel, Scale, CheckCircle } from 'lucide-react';

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-6 space-y-12 animate-fade-in pb-24">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <Gavel className="text-blue-600" size={32} /> Terms of Service
        </h1>
        <p className="text-slate-500 font-medium mt-2 uppercase tracking-widest text-[10px]">Effective Date: March 22, 2026</p>
      </div>

      <div className="prose prose-slate max-w-none space-y-8 text-slate-600 font-medium leading-relaxed">
        <section className="space-y-4 bg-white p-8 rounded-[2.5rem] shadow-premium border border-slate-50">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <CheckCircle size={18} className="text-blue-600" /> 1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using the LexDesk platform, you agree to be bound by these Terms of Service (EULA). This is a legal agreement between you (the "User") and LexDesk ("the Provider").
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Scale size={18} className="text-blue-600" /> 2. Professional Conduct
          </h2>
          <p>
            The platform is intended exclusively for professional use by law firms, lawyers, and legal support staff. You agree to use the platform in compliance with your jurisdiction's professional code of conduct and ethics. 
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Data Accuracy:</strong> You are responsible for ensuring all case numbers, court dates, and client information entered are accurate.</li>
            <li><strong>Access Control:</strong> You must safeguard your authentication credentials and notify your firm administrator immediately of any unauthorized access.</li>
          </ul>
        </section>

        <section className="space-y-4 bg-amber-50 p-8 rounded-[2.5rem] border border-amber-100">
          <h2 className="text-lg font-black text-amber-900 flex items-center gap-2">
            <ShieldAlert size={18} className="text-amber-600" /> 3. No Legal Advice
          </h2>
          <p className="text-amber-800">
            LexDesk is a software tool for practice management and organization. We do not provide legal advice, legal strategy, or any form of professional legal services. The accuracy of the legal work product remains the sole responsibility of the attorney in charge of the matter.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <FileText size={18} className="text-blue-600" /> 4. Service Limitations & Liability
          </h2>
          <p>
            We strive for 99.9% uptime. However, we do not guarantee that the service will be error-free or uninterrupted. LexDesk is not liable for missed court dates or procedural failures resulting from software downtime or user input errors.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <FileText size={18} className="text-blue-600" /> 5. Termination & Data Deletion
          </h2>
          <p>
            You may terminate your use of the service at any time by deleting your account through the system settings. Upon deletion, your personal identity and profile data will be permanently removed from our active database. 
          </p>
        </section>
      </div>

      <div className="pt-12 border-t border-slate-100">
        <p className="text-xs text-slate-400 text-center font-bold italic">
          Last revised: March 2026. Continued use of the platform after revision constitutes acceptance of new terms.
        </p>
      </div>
    </div>
  );
}
