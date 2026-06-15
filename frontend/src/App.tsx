import { useMemo, useState } from 'react';

type Analysis = {
  score: number;
  strengths: string[];
  issues: string[];
  recommendations: string[];
  summary: string;
  metrics: {
    words: number;
    bullets: number;
    sectionsFound: string[];
    actionVerbs: string[];
  };
};

const sampleResume = `Alex Morgan
Product-minded Frontend Engineer
alex@example.com | +1 555 010 4455

Skills
React, TypeScript, FastAPI, accessibility, testing

Experience
- Built a design system used by 4 product teams.
- Improved dashboard load time by 38% with profiling and caching.
- Developed onboarding flows that reduced support tickets.

Education
B.S. Computer Science

Projects
- Created a local-first finance dashboard with offline storage.`;

function App() {
  const [resumeText, setResumeText] = useState(sampleResume);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const apiUrl = useMemo(() => import.meta.env.VITE_API_URL ?? 'http://localhost:8000', []);

  async function analyzeResume() {
    setError('');
    setAnalysis(null);
    if (!resumeText.trim()) {
      setError('Paste resume text before running the analyzer.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: resumeText }),
      });

      if (!response.ok) {
        throw new Error('Analyzer service returned an error.');
      }

      setAnalysis(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyze the resume.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <section className="intro">
        <div>
          <p className="eyebrow">Rule-based career assistant</p>
          <h1>AI Resume Analyzer</h1>
          <p>
            Paste a resume and get a score, detected strengths, gaps, and a mock AI-style summary.
            No paid API keys are required.
          </p>
        </div>
        <button onClick={() => setResumeText(sampleResume)}>Load sample</button>
      </section>

      <section className="workspace">
        <div className="panel editor">
          <label htmlFor="resume">Resume text</label>
          <textarea
            id="resume"
            value={resumeText}
            onChange={(event) => setResumeText(event.target.value)}
            spellCheck="false"
          />
          <div className="actions">
            <button onClick={analyzeResume} disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze resume'}
            </button>
            <span>{resumeText.trim().split(/\s+/).filter(Boolean).length} words</span>
          </div>
          {error && <p className="error">{error}</p>}
        </div>

        <div className="panel results">
          {!analysis ? (
            <div className="empty">
              <h2>Analysis appears here</h2>
              <p>Run the analyzer to see scoring, metrics, and recommendations.</p>
            </div>
          ) : (
            <>
              <div className="score-row">
                <div>
                  <p className="eyebrow">Resume score</p>
                  <strong>{analysis.score}</strong>
                </div>
                <div className="progress" aria-label={`Score ${analysis.score} out of 100`}>
                  <span style={{ width: `${analysis.score}%` }} />
                </div>
              </div>

              <p className="summary">{analysis.summary}</p>

              <div className="metrics">
                <span>{analysis.metrics.words} words</span>
                <span>{analysis.metrics.bullets} bullets</span>
                <span>{analysis.metrics.sectionsFound.length} sections</span>
                <span>{analysis.metrics.actionVerbs.length} action verbs</span>
              </div>

              <ResultList title="Strengths" items={analysis.strengths} />
              <ResultList title="Issues" items={analysis.issues} />
              <ResultList title="Recommendations" items={analysis.recommendations} />
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function ResultList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="list-block">
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default App;
