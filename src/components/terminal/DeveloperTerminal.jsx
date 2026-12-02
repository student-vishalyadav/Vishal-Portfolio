import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Terminal as TerminalIcon, X, Minimize2, Maximize2, CornerDownLeft } from "lucide-react";
import { personalInfo, aboutContent, skillCategories, projectsData, experienceData } from "../../data/portfolioData";
import { useTheme } from "../../context/ThemeContext";

const BANNER = `
  _    ___      __          __    __             
 | |  / (_)____/ /_  ____ _/ /   / /__  ___  __  
 | | / / / ___/ __ \\/ __ \`/ /   / //_/ / _ \\/ / / /
 | |/ / (__  ) / / / /_/ / /___/ ,<   /  __/ /_/ / 
 |___/_/____/_/ /_/\\__,_/_____/_/|_|  \\___/\\__, /  
                                          /____/   
 Type 'help' to see the list of supported commands.
`;

export default function DeveloperTerminal({ isOpen, onClose, onOpenResumeModal }) {
  const [history, setHistory] = useState([
    { type: "banner", content: BANNER },
    { type: "output", content: "Terminal session active. Type 'help' to explore Vishal's portfolio." },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isMaximized, setIsMaximized] = useState(false);

  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Auto-scroll to bottom of terminal output
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  if (!isOpen) return null;

  const executeCommand = (rawCommand) => {
    const trimmed = rawCommand.trim().toLowerCase().slice(0, 50); // limit length
    if (!trimmed) return;

    // Append to command history for arrow-key recall
    setCmdHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    // Record user command entry in display
    const newEntry = { type: "command", content: trimmed };

    const args = trimmed.split(/\s+/);
    const command = args[0];

    let outputEntry = null;

    switch (command) {
      case "help":
        outputEntry = {
          type: "output",
          content: `
Available commands:
  help        - List all supported commands
  about       - Overview of Vishal Yadav and engineering philosophy
  skills      - Categorized list of verified technical competencies
  projects    - Browse featured projects and access case studies
  experience  - View professional experience
  contact     - View direct email and social channels
  github      - Open Vishal's GitHub profile
  theme       - Toggle between dark and light themes (current: ${theme})
  resume      - Open verified curriculum vitae modal
  clear       - Clear the terminal screen
`,
        };
        break;

      case "about":
        outputEntry = {
          type: "output",
          content: `${personalInfo.headline}\n${personalInfo.title}\n\n${aboutContent.paragraphs[0]}\n\nCore Focus: Clean Architecture, Full-Stack Synergy, and Resilient API Design.`,
        };
        break;

      case "skills": {
        const skillsList = skillCategories
          .map((cat) => `[${cat.title}]\n  ${cat.skills.map((s) => s.name).join(", ")}`)
          .join("\n\n");
        outputEntry = {
          type: "output",
          content: `Verified Skills & Technologies:\n\n${skillsList}`,
        };
        break;
      }

      case "projects": {
        const pList = projectsData
          .map((p) => `• ${p.title} (${p.category})\n  ${p.description}\n  Case Study: /projects/${p.slug || p.id}`)
          .join("\n\n");
        outputEntry = {
          type: "output",
          content: `Featured Projects:\n\n${pList}\n\n(Tip: Type 'project <slug>' or click cards to view deep case studies)`,
        };
        break;
      }

      case "project": {
        const targetSlug = args[1];
        if (!targetSlug) {
          outputEntry = {
            type: "error",
            content: "Please provide a project slug. Example: 'project fast-printers' or 'project rebook'",
          };
        } else {
          const match = projectsData.find((p) => p.slug === targetSlug || p.id === targetSlug);
          if (match) {
            outputEntry = {
              type: "output",
              content: `Navigating to case study: ${match.title}...`,
            };
            setTimeout(() => {
              navigate(`/projects/${match.slug || match.id}`);
              onClose();
            }, 600);
          } else {
            outputEntry = {
              type: "error",
              content: `Project '${targetSlug}' not found. Type 'projects' to see available slugs.`,
            };
          }
        }
        break;
      }

      case "experience": {
        const exp = experienceData[0];
        outputEntry = {
          type: "output",
          content: `
Career Experience:
  Role:     ${exp.role}
  Company:  ${exp.company}
  Period:   ${exp.period} (${exp.location})
  Summary:  ${exp.description}

Key Deliverables:
${exp.responsibilities.map((r) => `  - ${r}`).join("\n")}
`,
        };
        break;
      }

      case "contact":
        outputEntry = {
          type: "output",
          content: `
Direct Contact Channels:
  Email:    ${personalInfo.email}
  GitHub:   ${personalInfo.socialLinks.github}
  LinkedIn: ${personalInfo.socialLinks.linkedin}
  Status:   ${personalInfo.availability.label}
`,
        };
        break;

      case "github":
        window.open(personalInfo.socialLinks.github, "_blank", "noopener,noreferrer");
        outputEntry = {
          type: "output",
          content: `Opening GitHub profile in a new tab: ${personalInfo.socialLinks.github}`,
        };
        break;

      case "theme": {
        toggleTheme();
        outputEntry = {
          type: "output",
          content: `Theme toggled. New mode: ${theme === "dark" ? "light" : "dark"}`,
        };
        break;
      }

      case "resume":
        onOpenResumeModal();
        outputEntry = {
          type: "output",
          content: "Opening curriculum vitae preview modal...",
        };
        break;

      case "clear":
        setHistory([]);
        return;

      default:
        outputEntry = {
          type: "error",
          content: `command not found: '${trimmed}'. Type 'help' for a list of available commands.`,
        };
        break;
    }

    setHistory((prev) => [...prev, newEntry, outputEntry].slice(-100)); // cap history
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      executeCommand(inputVal);
      setInputVal("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyIndex === -1 ? cmdHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInputVal(cmdHistory[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cmdHistory.length === 0 || historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= cmdHistory.length) {
        setHistoryIndex(-1);
        setInputVal("");
      } else {
        setHistoryIndex(nextIdx);
        setInputVal(cmdHistory[nextIdx]);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terminal-title"
    >
      <div
        className={`bg-slate-950 text-slate-200 rounded-2xl border border-slate-800 shadow-2xl flex flex-col transition-all duration-300 overflow-hidden font-mono text-xs sm:text-sm ${
          isMaximized
            ? "w-full h-full max-w-full max-h-full rounded-none"
            : "w-full max-w-3xl h-[560px]"
        }`}
      >
        {/* Terminal Title Bar */}
        <div className="bg-slate-900/90 px-4 py-3 border-b border-slate-800 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onClose}
                className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 transition-colors"
                aria-label="Close terminal"
              />
              <button
                type="button"
                onClick={() => setIsMaximized(!isMaximized)}
                className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors"
                aria-label="Maximize terminal"
              />
              <div className="w-3 h-3 rounded-full bg-emerald-500 opacity-60" />
            </div>
            <div className="flex items-center gap-2 ml-3 text-slate-400">
              <TerminalIcon className="w-3.5 h-3.5 text-blue-400" />
              <span id="terminal-title" className="font-semibold text-xs text-slate-300">
                vishal@dev-box: ~ (bash simulation)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <button
              type="button"
              onClick={() => setIsMaximized(!isMaximized)}
              className="p-1 hover:text-white rounded hover:bg-slate-800 transition-colors"
              aria-label={isMaximized ? "Restore" : "Maximize"}
            >
              {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:text-white rounded hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Terminal Content / Logs Area */}
        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-2 bg-slate-950/95 cursor-text"
        >
          {history.map((entry, idx) => {
            if (entry.type === "banner") {
              return (
                <pre
                  key={idx}
                  className="text-blue-400 font-bold leading-tight select-none overflow-x-auto text-[10px] sm:text-xs"
                >
                  {entry.content}
                </pre>
              );
            }
            if (entry.type === "command") {
              return (
                <div key={idx} className="flex items-center gap-2 text-slate-200">
                  <span className="text-emerald-400 font-bold">vishal@dev:~$</span>
                  <span>{entry.content}</span>
                </div>
              );
            }
            if (entry.type === "error") {
              return (
                <div key={idx} className="text-rose-400 whitespace-pre-wrap pl-4">
                  {entry.content}
                </div>
              );
            }
            return (
              <div key={idx} className="text-slate-300 whitespace-pre-wrap pl-4 leading-relaxed">
                {entry.content}
              </div>
            );
          })}
        </div>

        {/* Terminal Active Prompt Input */}
        <div className="bg-slate-900/70 p-3 sm:px-4 border-t border-slate-800/80 flex items-center gap-2">
          <span className="text-emerald-400 font-bold select-none text-xs sm:text-sm">
            vishal@dev:~$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type 'help'..."
            maxLength={50}
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-600 focus:outline-none font-mono text-xs sm:text-sm"
            aria-label="Terminal command input"
          />
          <button
            type="button"
            onClick={() => {
              executeCommand(inputVal);
              setInputVal("");
            }}
            className="text-slate-500 hover:text-blue-400 transition-colors p-1"
            aria-label="Execute command"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
