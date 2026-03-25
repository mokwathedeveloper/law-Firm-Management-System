'use client';
import { Shield, Lock, Eye, FileText, Globe } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-6 space-y-12 animate-fade-in pb-24">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <Shield className="text-blue-600" size={32} /> Privacy Policy
        </h1>
        <p className="text-slate-500 font-medium mt-2 uppercase tracking-widest text-[10px]">Effective Date: March 22, 2026</p>
      </div>

      <div className="prose prose-slate max-w-none space-y-8 text-slate-600 font-medium leading-relaxed">
        <section className="space-y-4 bg-white p-8 rounded-[2.5rem] shadow-premium border border-slate-50">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Globe size={18} className="text-blue-600" /> 1. Commitment to Data Protection
          </h2>
          <p>
            LexDesk ("we," "our," or "us") is committed to protecting the privacy and security of your legal practice data. This Privacy Policy explains how we collect, use, and safeguard professional and personal information within our Law Firm Management System.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Lock size={18} className="text-blue-600" /> 2. Information We Collect
          </h2>
          <p>
            We collect information necessary to provide legal practice management services, including:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Professional Identity:</strong> Full name, email address, job title, and firm affiliation.</li>
            <li><strong>Case Data:</strong> Information related to legal matters, clients, and court schedules uploaded by your firm.</li>
            <li><strong>Authentication Data:</strong> Secure identifiers managed via our identity provider (Supabase Auth).</li>
          </ul>
        </section>

        <section className="space-y-4 bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-premium">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <Shield size={18} className="text-blue-600" /> 3. Data Isolation (Multi-Tenancy)
          </h2>
          <p className="text-slate-400">
            Our system architecture strictly enforces "Tenant Isolation." Your firm's data is logically separated from all other firms using Row Level Security (RLS). No other law firm on the platform can access, view, or modify your confidential client files.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Eye size={18} className="text-blue-600" /> 4. Your Rights & Data Portability
          </h2>
          <p>
            You retain full ownership of your data. You have the right to access, correct, and delete your profile data at any time. Per App Store requirements, we provide a self-service "Delete Account" option in your settings which permanently removes your authentication identity and professional profile.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <FileText size={18} className="text-blue-600" /> 5. Regulatory Compliance
          </h2>
          <p>
            We process data in accordance with international data protection standards. We do not sell, trade, or rent your data to third parties for marketing purposes.
          </p>
        </section>
      </div>

      <div className="pt-12 border-t border-slate-100">
        <p className="text-xs text-slate-400 text-center font-bold italic">
          For privacy-related inquiries, contact your Firm Administrator or the LexDesk Legal Compliance Team.
        </p>
      </div>
    </div>
  );
}
