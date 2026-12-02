import { Layout, Server, Layers, Cpu, ArrowRight, CheckCircle2 } from "lucide-react";
import { servicesData } from "../../data/portfolioData";

export default function Services() {
  const getIcon = (iconName) => {
    switch (iconName) {
      case "Layout":
        return <Layout className="w-6 h-6 text-blue-600" />;
      case "Server":
        return <Server className="w-6 h-6 text-indigo-600" />;
      case "Layers":
        return <Layers className="w-6 h-6 text-blue-500" />;
      case "Cpu":
        return <Cpu className="w-6 h-6 text-emerald-600" />;
      default:
        return <Layout className="w-6 h-6 text-blue-600" />;
    }
  };

  return (
    <section id="services" className="py-20 lg:py-28 bg-[#EEF2FF]/40 dark:bg-slate-900/40 border-t border-slate-200/60 dark:border-slate-800/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            What I Deliver
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Specialized Development Capabilities
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
            End-to-end full-stack capabilities focused on clean code, system stability, and intuitive user experiences.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {servicesData.map((service) => (
            <div
              key={service.id}
              className="bg-white dark:bg-slate-900/90 rounded-3xl p-7 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div className="space-y-4">
                {/* Icon Container with restrained 3D look */}
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-50 to-blue-50/50 dark:from-slate-800 dark:to-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:shadow-md transition-all duration-300">
                  {getIcon(service.icon)}
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {service.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {service.description}
                </p>

                {/* Deliverables */}
                <div className="pt-2 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Core Capabilities:
                  </span>
                  <ul className="space-y-1.5">
                    {service.deliverables.map((item, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                <span>Hands-on capability</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

