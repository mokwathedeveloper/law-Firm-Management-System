'use client';
import { ShieldCheck, Lock, Eye, Zap, Scale, History } from 'lucide-react';
import { motion } from 'framer-motion';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
};

export default function PrivacyPage() {
  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-4xl mx-auto py-20 px-6 sm:px-10 space-y-20"
    >
      {/* Editorial Header */}
      <motion.div variants={item} className="space-y-6 text-center">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-12 bg-slate-300" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Legal Protocol</span>
          <span className="h-px w-12 bg-slate-300" />
        </div>
        <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] font-serif-organic italic">
          Privacy Architecture.
        </h1>
        <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-2xl mx-auto">
          Our commitment to the absolute sanctity of litigation intelligence and personnel data integrity.
        </p>
      </motion.div>

      {/* Protocol Content */}
      <motion.div variants={item} className="card-organic p-12 bg-white space-y-16 shadow-premium">
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
              <ShieldCheck size={20} strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Data Sovereignty</h2>
          </div>
          <p className="text-slate-600 leading-relaxed font-medium">
            Every byte of data indexed within LexDesk is cryptographically isolated at the tenant level. We employ AES-256 at-rest encryption and TLS 1.3 for all transit layers, ensuring that firm intelligence remains exclusively within your jurisdictional control.
          </p>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
              <Lock size={20} strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Access Intelligence</h2>
          </div>
          <p className="text-slate-600 leading-relaxed font-medium">
            Access to the registry is governed by a strict Zero-Trust architecture. Authorization is verified through multi-factor protocols and every successful or failed access attempt is indexed in the immutable audit trail.
          </p>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner">
              <History size={20} strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Retention Policy</h2>
          </div>
          <p className="text-slate-600 leading-relaxed font-medium">
            Historical matter records are maintained in high-integrity archival vaults until a formal purge request is initiated by a Managing Partner. LexDesk does not monetize, distribute, or index your data for external analysis.
          </p>
        </section>
      </motion.div>

      {/* Footer Identity */}
      <motion.div variants={item} className="text-center pt-10">
         <div className="inline-flex items-center gap-4 px-6 py-3 rounded-2xl bg-slate-950 text-white shadow-2xl">
            <Scale size={18} className="text-blue-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Verified Secure Protocol v4.2</span>
         </div>
      </motion.div>
    </motion.div>
  );
}
