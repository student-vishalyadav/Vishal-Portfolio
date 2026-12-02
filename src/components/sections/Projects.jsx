import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Check, 
  Sparkles,
  ArrowUpRight,
  FolderGit2,
  BookOpen
} from "lucide-react";
import { GithubIcon } from "../common/Icons";
import { projectsData } from "../../data/portfolioData";

export default function Projects() {
  const [filter, setFilter] = useState("All");

  const categories = ["All", ...new Set(projectsData.map((project) => project.category))];

  const filteredProjects =
    filter === "All"
      ? projectsData
      : projectsData.filter((p) => p.category === filter);

  // Gradient themes for each project thumbnail to give rich visual identity
  const projectGradients = {
    "fast-printers": "from-blue-600/30 via-cyan-500/20 to-slate-900",
    "rebook": "from-emerald-600/30 via-teal-500/20 to-slate-900",
  };

  return (
    <section id="projects" className="py-24 lg:py-32 bg-[#0B1120] text-[#F8FAFC] relative overflow-hidden">
      
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-indigo-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold uppercase tracking-wider text-blue-400">
            Portfolio Showcase
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            Featured Projects
          </h2>
          <p className="text-base sm:text-lg text-slate-400">
            Real-world full-stack systems built with modern JavaScript frameworks, robust APIs, and clean data modeling.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-14">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                filter === cat
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                  : "bg-slate-900/90 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredProjects.map((project) => {
            const projectSlug = project.slug || project.id;
            return (
              <div
                key={project.id}
                className="bg-[#111827] rounded-3xl border border-slate-800/90 hover:border-blue-500/40 shadow-xl overflow-hidden flex flex-col justify-between card-hover-3d group"
              >
                <div>
                  {/* Clickable Project Header Banner / Thumbnail */}
                  <Link
                    to={`/projects/${projectSlug}`}
                    className="block focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label={`View ${project.title} Case Study`}
                  >
                    <div
                      className={`h-48 sm:h-56 w-full bg-gradient-to-br ${
                        projectGradients[project.id] || "from-blue-600/30 to-slate-900"
                      } p-6 relative flex flex-col justify-between border-b border-slate-800/80 transition-opacity group-hover:opacity-95`}
                    >
                      {/* Decorative Browser Bar */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-700/50">
                          {project.category}
                        </span>
                      </div>

                      {/* Project Title overlay */}
                      <div className="space-y-1">
                        <h3 className="text-2xl font-bold text-white tracking-tight group-hover:text-blue-400 transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-xs font-medium text-slate-300">
                          {project.subtitle}
                        </p>
                      </div>

                      {/* Corner Accent Icon */}
                      <div className="absolute right-6 bottom-5 w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-700/60 flex items-center justify-center text-blue-400 shadow-md group-hover:scale-105 transition-transform">
                        <FolderGit2 className="w-5 h-5" />
                      </div>
                    </div>
                  </Link>

                  {/* Card Body */}
                  <div className="p-7 space-y-6">
                    {/* Overview */}
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {project.description}
                    </p>

                    {/* Problem Statement Callout */}
                    <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800/90 space-y-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Problem Addressed
                      </span>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {project.problemStatement}
                      </p>
                    </div>

                    {/* Key Features */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Key Highlights:
                      </span>
                      <ul className="space-y-1.5">
                        {project.features.map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                            <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Tech Stack Pills */}
                    <div className="pt-2">
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.map((tech, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium bg-slate-900 text-slate-300 border border-slate-700/60"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Links Footer */}
                <div className="px-7 py-4 bg-slate-900/70 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={`/projects/${projectSlug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Case Study</span>
                  </Link>

                  <div className="flex items-center gap-3">
                    {project.githubUrl && <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                      <span>Code</span>
                    </a>}

                    {project.liveDemoUrl && <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600/90 hover:bg-blue-600 text-white text-xs font-semibold shadow-xs hover:shadow-md transition-all"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
