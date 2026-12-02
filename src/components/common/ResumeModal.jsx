import { X, Briefcase, Code2, Download, CheckCircle2 } from "lucide-react";
import { personalInfo, experienceData, educationData, certificationsData, achievementsData, projectsData, skillCategories } from "../../data/portfolioData";

export default function ResumeModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden relative my-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-title"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Code2 className="w-5 h-5" />
            <h3 id="resume-title" className="font-bold text-lg">
              Curriculum Vitae — {personalInfo.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer"
            aria-label="Close resume modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Resume Preview */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto text-slate-800 dark:text-slate-200">
          
          {/* Header info */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-5 space-y-1.5">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{personalInfo.name}</h2>
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">{personalInfo.title}</p>
            <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-400 pt-1">
              <span>Email: {personalInfo.email}</span>
              <span>Location: {personalInfo.location}</span>
              <span>Phone: {personalInfo.phone}</span>
            </div>
          </div>

          {/* Professional Summary */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Professional Summary
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {personalInfo.shortBio}
            </p>
          </div>

          {/* Experience */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Experience</span>
            </h4>
            {experienceData.map((exp, idx) => (
              <div key={idx} className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/70 dark:border-slate-700 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-sm">{exp.role}</h5>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">{exp.company}</p>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                    {exp.period}
                  </span>
                </div>
                <ul className="space-y-1 pt-1">
                  {exp.responsibilities.slice(0, 3).map((resp, rIdx) => (
                    <li key={rIdx} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Core Technologies */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Core Competencies
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {skillCategories.flatMap((category) => category.skills).map((skill) => skill.name).map((tech) => (
                <span key={tech} className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 rounded-lg text-xs font-medium border border-blue-100 dark:border-blue-900/50">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Projects</h4>
            {projectsData.map((project) => (
              <p key={project.id} className="text-sm text-slate-600 dark:text-slate-300">
                <strong>{project.title}:</strong> {project.description}
              </p>
            ))}
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Education</h4>
            {educationData.map((item) => (
              <p key={item.degree} className="text-sm text-slate-600 dark:text-slate-300">
                <strong>{item.degree}</strong> · {item.institution} · {item.period}
              </p>
            ))}
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Certifications</h4>
            {certificationsData.map((item) => (
              <p key={item.name} className="text-sm text-slate-600 dark:text-slate-300">
                <strong>{item.name}</strong> · {item.issuer} · {item.date}
              </p>
            ))}
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Achievements</h4>
            <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">
              {achievementsData.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>

        </div>

        {/* Modal Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Based on Vishal's November 2026 resume
          </div>
          <div className="flex items-center gap-2">
            <a
              href={personalInfo.resumeUrl}
              download
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Resume PDF</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

