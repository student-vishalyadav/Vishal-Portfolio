import { Code, Database, Server, Cpu, CheckCircle2, Terminal } from "lucide-react";
import { aboutContent } from "../../data/portfolioData";

export default function About() {
  const iconMap = [
    <Code key="code" className="w-5 h-5 text-blue-600 dark:text-blue-400" />,
    <Server key="server" className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
    <Database key="db" className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    <Cpu key="cpu" className="w-5 h-5 text-sky-600 dark:text-sky-400" />,
  ];

  return (
    <section id="about" className="py-20 lg:py-28 bg-[#F8FAFC] dark:bg-[#0B1120] border-t border-slate-200/60 dark:border-slate-800/60 transition-colors duration-300 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            About Vishal
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            MERN Stack Developer in Noida
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
            Building responsive applications and reliable APIs with React, Node.js, and databases.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Narrative Box */}
          <div className="lg:col-span-6 space-y-5 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Terminal className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Full-Stack Perspective</span>
            </h3>
            
            {aboutContent.paragraphs.map((para, index) => (
              <p key={index} className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
                {para}
              </p>
            ))}

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-lg">
                Full-Stack Development
              </span>
              <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-lg">
                RESTful API Design
              </span>
              <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-lg">
                SQL & NoSQL Modeling
              </span>
              <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-lg">
                E-commerce Workflows
              </span>
            </div>
          </div>

          {/* Right Highlights Cards */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {aboutContent.highlights.map((item, index) => (
              <div
                key={index}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {iconMap[index % iconMap.length]}
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Hands-on experience</span>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
