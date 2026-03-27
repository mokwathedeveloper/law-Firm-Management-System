'use client';
import { Gavel, Scale, Shield, FileText, Zap, Globe } from 'lucide-react';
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

export default function TermsPage() {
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
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Jurisdictional Mandate</span>
          <span className="h-px w-12 bg-slate-300" />
        </div>
        <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] font-serif-organic italic">
          Service Protocol.
        </h1>
        <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-2xl mx-auto">
          The formal operational framework governing the use of LexDesk firm intelligence systems.
        </p>
      </motion.div>

      {/* Protocol Content */}
      <motion.div variants={item} className="card-organic p-12 bg-white space-y-16 shadow-premium">
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
              <Scale size={20} strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Operational License</h2>
          </div>
          <p className="text-slate-600 leading-relaxed font-medium">
            Subject to these terms, LexDesk grants your firm a non-exclusive, non-transferable mandate to utilize our litigation management registry. This license is contingent upon the maintenance of an active firm status within our master index.
          </p>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
              <Shield size={20} strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Professional Conduct</h2>
          </div>
          <p className="text-slate-600 leading-relaxed font-medium">
            Users must adhere to the highest standards of professional responsibility. LexDesk is a tactical tool for authorized legal practitioners; any attempt to circumvent security protocols or compromise the registry's integrity will result in immediate identity termination.
          </p>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner">
              <Zap size={20} strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Service Integrity</h2>
          </div>
          <p className="text-slate-600 leading-relaxed font-medium">
            We aim for 99.9% operational availability of the digital vault. Scheduled registry synchronization and maintenance will be docketed 24 hours in advance. LexDesk is not liable for jurisdictional failures beyond our cryptographic control.
          </p>
        </section>
      </motion.div>

      {/* Footer Identity */}
      <motion.div variants={item} className="text-center pt-10">
         <div className="inline-flex items-center gap-4 px-6 py-3 rounded-2xl bg-slate-950 text-white shadow-2xl">
            <Gavel size={18} className="text-blue-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Enforceable Registry MSA v1.0</span>
         </div>
      </motion.div>
    </motion.div>
  );
}
