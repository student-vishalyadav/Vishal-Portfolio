import { useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  ArrowRight, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle, 
  Cpu, 
  UserCheck, 
  Target, 
  FolderGit2,
  Sparkles
} from "lucide-react";
import { GithubIcon } from "../common/Icons";
import { projectsData } from "../../data/portfolioData";

// URL protocol validator for security
function isValidUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default function ProjectCaseStudy() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const currentIndex = projectsData.findIndex(
    (p) => p.slug === slug || p.id === slug
  );
  const project = currentIndex !== -1 ? projectsData[currentIndex] : null;

  const prevProject =
    currentIndex > 0 ? projectsData[currentIndex - 1] : null;
  const nextProject =
    currentIndex < projectsData.length - 1
      ? projectsData[currentIndex + 1]
      : null;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (project) {
      document.title = `${project.title} — Case Study | Vishal Yadav`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          `Detailed case study of ${project.title}: ${project.summary || project.description}`
        );
      }
    } else {
      document.title = "Project Not Found | Vishal Yadav";
    }
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-200 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-6 bg-slate-900/90 p-8 rounded-3xl border border-slate-800 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">Case Study Not Found</h1>
            <p className="text-sm text-slate-400">
              The project case study you requested could not be located or may have been updated.
            </p>
          </div>
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/25 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  const validRepoUrl = isValidUrl(project.repositoryUrl || project.githubUrl);
  const validDemoUrl = isValidUrl(project.liveDemoUrl);

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-40 bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-800/80 py-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/#projects")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-blue-400" />
            <span>Back to All Projects</span>
          </button>

          <div className="flex items-center gap-3">
            {validRepoUrl && (
              <a
                href={project.repositoryUrl || project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-all"
              >
                <GithubIcon className="w-3.5 h-3.5" />
                <span>Code</span>
              </a>
            )}
            {validDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
              >
                <span>Live Demo</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Hero Case Study Banner */}
      <section className="pt-12 pb-16 border-b border-slate-800/60 bg-gradient-to-b from-blue-950/20 via-[#0B1120] to-[#0B1120] relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400 uppercase tracking-wider">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Case Study • {project.category}</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {project.title}
            </h1>
            <p className="text-lg sm:text-xl font-medium text-slate-300 max-w-3xl">
              {project.subtitle}
            </p>
          </div>

          <p className="text-base sm:text-lg text-slate-400 max-w-4xl leading-relaxed">
            {project.summary || project.description}
          </p>

          {/* Metadata quick-row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Role
              </span>
              <span className="text-sm font-semibold text-slate-200">
                {project.role || "Full-Stack Developer"}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Category
              </span>
              <span className="text-sm font-semibold text-slate-200">
                {project.category}
              </span>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Core Stack
              </span>
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-900 text-slate-300 border border-slate-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Case Study Body */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        
        {/* 1. Problem & Solution Split */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Problem */}
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800/90 shadow-xl space-y-4">
            <div className="inline-flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              <span>The Problem</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Addressing Real-World User Friction
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {project.problem || project.problemStatement}
            </p>
          </div>

          {/* Solution */}
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-blue-500/20 shadow-xl space-y-4">
            <div className="inline-flex items-center gap-2 text-emerald-400 font-bold text-sm uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>The Solution</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Engineered Architecture
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {project.solution || project.description}
            </p>
          </div>
        </section>

        {/* 2. Target Audience & Goals */}
        <section className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800/80 space-y-6">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-sm uppercase tracking-wider">
            <Target className="w-4 h-4" />
            <span>Goals & Target Users</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-2">
              <h3 className="text-lg font-bold text-white">Intended Users</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {project.targetAudience || "Web users and clients needing straightforward, reliable digital workflows."}
              </p>
            </div>

            <div className="md:col-span-7 space-y-3">
              <h3 className="text-lg font-bold text-white">Primary Objectives</h3>
              <ul className="space-y-2">
                {(project.goals || [
                  "Build modular, clean code adhering to modern JavaScript best practices.",
                  "Deliver responsive, accessible UI components with fast interaction times.",
                  "Ensure robust data handling and resilient backend API contracts.",
                ]).map((goal, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3. My Role & Responsibilities */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-sm uppercase tracking-wider">
            <UserCheck className="w-4 h-4" />
            <span>Role & Engineering Responsibilities</span>
          </div>
          <h2 className="text-2xl font-bold text-white">
            Hands-On Contributions
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(project.responsibilities || [
              "Designed client interfaces and implemented component state logic.",
              "Constructed server-side REST API routes with input validation.",
              "Modeled persistent data schemas and query logic.",
              "Conducted testing, bug fixing, and performance profiling.",
            ]).map((resp, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/90 flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0 font-mono text-xs font-bold mt-0.5">
                  {idx + 1}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{resp}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Technical Implementation & Data Flow */}
        <section className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm uppercase tracking-wider">
            <Cpu className="w-4 h-4" />
            <span>Technical Implementation</span>
          </div>

          <h2 className="text-2xl font-bold text-white">
            Technical Stack & Implementation
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {project.technicalDetails}
          </p>

          {/* ASCII / Monospace Architecture Diagram */}
          {project.architectureFlow && (
            <div className="p-5 rounded-2xl bg-black/60 border border-slate-800 font-mono text-xs text-blue-300 overflow-x-auto">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-2 font-sans font-bold">
                System Data Flow
              </span>
              <code>{project.architectureFlow}</code>
            </div>
          )}
        </section>

        {/* 5. Key Features */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-sm uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Features Breakdown</span>
          </div>
          <h2 className="text-2xl font-bold text-white">
            What Makes It Functional
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.features.map((feat, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-200 leading-relaxed">{feat}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Challenges & Solutions */}
        {project.challenges && project.challenges.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              <span>Engineering Challenges & Solutions</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              Overcoming Real Constraints
            </h2>

            <div className="space-y-4">
              {project.challenges.map((item, idx) => (
                <div
                  key={idx}
                  className="p-6 sm:p-7 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                      Challenge {idx + 1}:
                    </span>
                    <p className="text-sm font-semibold text-white">
                      {item.challenge}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80 space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Engineering Solution:
                    </span>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {item.solution}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Prev / Next Navigation */}
        <section className="pt-12 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prevProject ? (
            <Link
              to={`/projects/${prevProject.slug || prevProject.id}`}
              className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-blue-500/40 hover:bg-slate-900 transition-all flex flex-col justify-between group"
            >
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                Previous Project
              </span>
              <span className="text-base font-bold text-white group-hover:text-blue-400 transition-colors mt-2">
                {prevProject.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextProject ? (
            <Link
              to={`/projects/${nextProject.slug || nextProject.id}`}
              className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-blue-500/40 hover:bg-slate-900 transition-all flex flex-col justify-between text-right group"
            >
              <span className="text-xs font-semibold text-slate-500 flex items-center justify-end gap-1">
                Next Project
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
              <span className="text-base font-bold text-white group-hover:text-blue-400 transition-colors mt-2">
                {nextProject.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
        </section>

      </main>
    </div>
  );
}
