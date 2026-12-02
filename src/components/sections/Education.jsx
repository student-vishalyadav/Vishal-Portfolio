import { educationData, certificationsData, achievementsData } from "../../data/portfolioData";

export default function Education() {
  return (
    <section id="education" className="py-20 lg:py-28 bg-white dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Education, Training & Achievements</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">Formal study and web development training.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          <div className="p-7 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Education</h3>
            {educationData.map((item) => (
              <div key={item.degree}>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{item.degree}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{item.institution}</p>
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">{item.period}</p>
              </div>
            ))}
          </div>
          <div className="p-7 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Certifications</h3>
            <div className="space-y-4">
              {certificationsData.map((item) => (
                <div key={item.name}>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{item.issuer} · {item.date}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-5xl mx-auto mt-6 p-7 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Achievements & Continued Learning</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {achievementsData.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
