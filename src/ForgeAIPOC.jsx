import { useState, useEffect, useRef } from "react";

const STAGES = [
  { id: "collect", label: "Collect", icon: "📥", color: "#1A8FE3" },
  { id: "organize", label: "Organize", icon: "🗂️", color: "#8E44AD" },
  { id: "optimize", label: "Optimize", icon: "🧠", color: "#F39C12" },
  { id: "execute", label: "Execute", icon: "⚡", color: "#E74C3C" },
  { id: "verify", label: "Verify", icon: "✅", color: "#27AE60" },
];

const STACKS = [
  { id: "nextjs", label: "Next.js + TypeScript", icon: "▲" },
  { id: "react", label: "React + Vite", icon: "⚛" },
  { id: "node", label: "Node.js + Express", icon: "🟩" },
  { id: "python", label: "Python + FastAPI", icon: "🐍" },
  { id: "django", label: "Django", icon: "🎯" },
  { id: "dotnet", label: ".NET Core", icon: "🔷" },
];

const COMPLIANCE = [
  { id: "sbp", label: "SBP (State Bank of Pakistan)" },
  { id: "pcidss", label: "PCI-DSS" },
  { id: "ppra", label: "PPRA (Government Procurement)" },
  { id: "soc2", label: "SOC 2" },
  { id: "custom", label: "Custom Framework" },
];

const DEMO_TASKS = [
  { id: 1, title: "Setup project scaffolding", wave: 1, files: ["package.json", "tsconfig.json", "next.config.js"], est: "2 min" },
  { id: 2, title: "Create database schema & Prisma models", wave: 1, files: ["prisma/schema.prisma", "lib/db.ts"], est: "3 min" },
  { id: 3, title: "Build authentication module", wave: 1, files: ["app/api/auth/[...nextauth]/route.ts", "lib/auth.ts"], est: "4 min" },
  { id: 4, title: "Create document upload & indexing pipeline", wave: 2, files: ["app/api/documents/upload/route.ts", "lib/indexer.ts", "lib/embeddings.ts"], est: "5 min" },
  { id: 5, title: "Build RAG query engine", wave: 2, files: ["lib/rag-engine.ts", "lib/vector-store.ts", "lib/prompt-templates.ts"], est: "6 min" },
  { id: 6, title: "Create chat UI component", wave: 3, files: ["components/ChatPanel.tsx", "components/MessageBubble.tsx", "hooks/useChat.ts"], est: "4 min" },
  { id: 7, title: "Build admin dashboard", wave: 3, files: ["app/admin/page.tsx", "components/DocumentList.tsx", "components/UsageStats.tsx"], est: "5 min" },
  { id: 8, title: "Add comprehensive test suite", wave: 4, files: ["__tests__/auth.test.ts", "__tests__/rag.test.ts", "__tests__/chat.test.ts"], est: "4 min" },
];

const DEMO_CODE_STREAM = [
  "// lib/rag-engine.ts",
  "// Imports: VectorStore, generateEmbedding, Anthropic SDK",
  "",
  "interface RAGResponse {",
  "  answer: string;",
  "  sources: DocumentChunk[];",
  "  confidence: number;",
  "}",
  "",
  "export class RAGEngine {",
  "  private vectorStore: VectorStore;",
  "  private client: Anthropic;",
  "",
  "  constructor() {",
  "    this.vectorStore = new VectorStore({",
  "      dimensions: 1536,",
  "      similarityMetric: 'cosine',",
  "    });",
  "    this.client = new Anthropic();",
  "  }",
  "",
  "  async query(question: string): Promise<RAGResponse> {",
  "    // Generate embedding for the question",
  "    const queryEmbedding = await generateEmbedding(question);",
  "",
  "    // Retrieve relevant document chunks",
  "    const relevantChunks = await this.vectorStore.search(",
  "      queryEmbedding,",
  "      { topK: 5, minScore: 0.7 }",
  "    );",
  "",
  "    // Build context from retrieved chunks",
  "    const context = relevantChunks",
  "      .map(chunk => chunk.content)",
  "      .join('\\n\\n---\\n\\n');",
  "",
  "    // Generate answer using Claude",
  "    const response = await this.client.messages.create({",
  "      model: 'claude-sonnet-4-20250514',",
  "      max_tokens: 1024,",
  "      system: 'You are an HR assistant. Answer based',",
  "      //  ONLY on the provided company documents.",
  "      messages: [{",
  "        role: 'user',",
  "        content: 'Context: ' + context + ' Question: ' + question",
  "      }]",
  "    });",
  "",
  "    return {",
  "      answer: response.content[0].text,",
  "      sources: relevantChunks,",
  "      confidence: this.calculateConfidence(relevantChunks),",
  "    };",
  "  }",
  "}",
].join("\n");

export default function ForgeAIPOC() {
  const [currentStage, setCurrentStage] = useState(0);
  const [projectDesc, setProjectDesc] = useState("");
  const [selectedStack, setSelectedStack] = useState(null);
  const [selectedCompliance, setSelectedCompliance] = useState([]);
  const [testingCoverage, setTestingCoverage] = useState(80);
  const [protectedPaths, setProtectedPaths] = useState([".env", ".env.local", "prisma/migrations/"]);
  const [contextScore, setContextScore] = useState(0);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizeProgress, setOptimizeProgress] = useState(0);
  const [artifacts, setArtifacts] = useState([]);
  const [executingTasks, setExecutingTasks] = useState([]);
  const [currentTaskIdx, setCurrentTaskIdx] = useState(-1);
  const [streamedCode, setStreamedCode] = useState("");
  const [verificationResults, setVerificationResults] = useState(null);
  const [showCritique, setShowCritique] = useState(false);
  const streamRef = useRef(null);

  useEffect(() => {
    let score = 0;
    if (projectDesc.length > 20) score += 25;
    if (selectedStack) score += 25;
    if (selectedCompliance.length > 0) score += 20;
    if (protectedPaths.length > 0) score += 15;
    if (testingCoverage >= 70) score += 15;
    setContextScore(score);
  }, [projectDesc, selectedStack, selectedCompliance, protectedPaths, testingCoverage]);

  const runOptimization = () => {
    setIsOptimizing(true);
    setOptimizeProgress(0);
    setArtifacts([]);
    const steps = [
      { at: 10, artifact: { name: "CLAUDE.md", tokens: 2840, type: "context" } },
      { at: 25, artifact: { name: "settings.json", tokens: 680, type: "config" } },
      { at: 40, artifact: { name: "skills/create-component.md", tokens: 1200, type: "skill" } },
      { at: 55, artifact: { name: "skills/write-test.md", tokens: 950, type: "skill" } },
      { at: 65, artifact: { name: "agents/code-reviewer.md", tokens: 1100, type: "agent" } },
      { at: 75, artifact: { name: "SPEC.md", tokens: 3200, type: "spec" } },
      { at: 85, artifact: { name: "ROADMAP.md", tokens: 1800, type: "plan" } },
      { at: 95, artifact: { name: "8 Task XML Specs", tokens: 4600, type: "tasks" } },
    ];
    const interval = setInterval(() => {
      setOptimizeProgress((p) => {
        const next = Math.min(p + 2, 100);
        const step = steps.find((s) => s.at === next);
        if (step) setArtifacts((prev) => [...prev, step.artifact]);
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsOptimizing(false), 500);
        }
        return next;
      });
    }, 80);
  };

  const runExecution = () => {
    setExecutingTasks(DEMO_TASKS.map((t) => ({ ...t, status: "queued" })));
    setCurrentTaskIdx(-1);
    setStreamedCode("");
    let idx = 0;
    const runNext = () => {
      if (idx >= DEMO_TASKS.length) return;
      setCurrentTaskIdx(idx);
      setExecutingTasks((prev) =>
        prev.map((t, i) =>
          i === idx ? { ...t, status: "running" } : i < idx ? { ...t, status: "completed" } : t
        )
      );
      if (idx === 4) {
        let charIdx = 0;
        if (streamRef.current) clearInterval(streamRef.current);
        streamRef.current = setInterval(() => {
          charIdx += 3;
          setStreamedCode(DEMO_CODE_STREAM.slice(0, charIdx));
          if (charIdx >= DEMO_CODE_STREAM.length) clearInterval(streamRef.current);
        }, 12);
      }
      idx++;
      if (idx < DEMO_TASKS.length) setTimeout(runNext, 2200);
      else
        setTimeout(() => {
          setExecutingTasks((prev) => prev.map((t) => ({ ...t, status: "completed" })));
          setCurrentTaskIdx(DEMO_TASKS.length);
        }, 2200);
    };
    runNext();
  };

  const runVerification = () => {
    setVerificationResults({
      layer1: { tests: "14/14 passing", lint: "0 errors", types: "Clean", build: "Success", status: "pass" },
      layer2: {
        status: "pass",
        findings: [
          { severity: "pass", msg: "All 8 task outputs produce real, functional code (no placeholders detected)" },
          { severity: "pass", msg: "Authentication module correctly uses NextAuth.js with credential provider" },
          { severity: "pass", msg: "RAG engine properly chains embedding → vector search → Claude API" },
          { severity: "warn", msg: "ChatPanel.tsx missing loading skeleton — consider adding for UX polish" },
          { severity: "pass", msg: "Database schema matches SPEC.md entity definitions" },
          { severity: "pass", msg: "All API routes include error handling and input validation" },
        ],
      },
      layer3: "pending",
    });
  };

  const scoreColor = contextScore >= 80 ? "#27AE60" : contextScore >= 50 ? "#F39C12" : "#E74C3C";

  const buildLabel =
    currentTaskIdx < 0
      ? "Preparing..."
      : currentTaskIdx >= DEMO_TASKS.length
        ? "✓ All tasks complete"
        : `Building: ${DEMO_TASKS[currentTaskIdx]?.title}`;

  return (
    <div
      style={{
        fontFamily: "'Outfit', 'DM Sans', sans-serif",
        background: "#0B1929",
        color: "#E8EDF2",
        minHeight: "100vh",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
        rel="stylesheet"
      />

      <div
        style={{
          background: "linear-gradient(135deg, #0F2B46 0%, #1A3A5C 100%)",
          borderBottom: "1px solid #1A8FE322",
          padding: "16px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #1A8FE3, #00C9A7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            F
          </div>
          <div>
            <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.5 }}>ForgeAI</span>
            <span style={{ fontSize: 11, color: "#5D6D7E", marginLeft: 8, fontWeight: 500 }}>
              by wAI Industries
            </span>
          </div>
        </div>
        <div
          style={{
            fontSize: 12,
            color: "#5D6D7E",
            background: "#0B192940",
            padding: "6px 14px",
            borderRadius: 20,
            border: "1px solid #1A8FE322",
          }}
        >
          Interactive POC — Visualization Only
        </div>
      </div>

      <div
        style={{
          padding: "20px 28px",
          display: "flex",
          alignItems: "center",
          gap: 4,
          background: "#0B192980",
        }}
      >
        {STAGES.map((s, i) => (
          <div key={s.id} style={{ display: "flex", alignItems: "center", flex: 1 }}>
            <button
              onClick={() => setCurrentStage(i)}
              style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: 10,
                border: `1.5px solid ${i === currentStage ? s.color : i < currentStage ? s.color + "44" : "#1C2833"}`,
                background:
                  i === currentStage ? s.color + "18" : i < currentStage ? s.color + "08" : "transparent",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "all 0.3s",
                color: "inherit",
              }}
            >
              <span style={{ fontSize: 18 }}>{i < currentStage ? "✓" : s.icon}</span>
              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: i <= currentStage ? s.color : "#5D6D7E",
                    letterSpacing: 0.5,
                  }}
                >
                  STAGE {i + 1}
                </div>
                <div style={{ fontSize: 13, fontWeight: 500, color: i <= currentStage ? "#E8EDF2" : "#5D6D7E" }}>
                  {s.label}
                </div>
              </div>
            </button>
            {i < 4 && (
              <div
                style={{
                  width: 20,
                  height: 2,
                  background: i < currentStage ? s.color + "66" : "#1C2833",
                  margin: "0 2px",
                }}
              />
            )}
          </div>
        ))}
      </div>

      <div style={{ padding: "24px 28px", maxHeight: "calc(100vh - 160px)", overflowY: "auto" }}>
        {currentStage === 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, color: "#1A8FE3" }}>
                📥 Describe Your Project
              </h2>
              <p style={{ fontSize: 13, color: "#5D6D7E", marginBottom: 20 }}>
                Tell ForgeAI what you want to build. We'll extract everything Claude Code needs.
              </p>

              <textarea
                value={projectDesc}
                onChange={(e) => setProjectDesc(e.target.value)}
                placeholder="e.g. Build an internal HR chatbot that answers employee questions from company policy documents. It should support WhatsApp and a web interface, with admin controls for uploading new documents..."
                style={{
                  width: "100%",
                  minHeight: 120,
                  padding: 14,
                  borderRadius: 10,
                  border: "1.5px solid #1C2833",
                  background: "#0F1F30",
                  color: "#E8EDF2",
                  fontSize: 14,
                  fontFamily: "inherit",
                  resize: "vertical",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />

              <h3 style={{ fontSize: 15, fontWeight: 600, marginTop: 24, marginBottom: 12, color: "#E8EDF2" }}>
                Tech Stack
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                {STACKS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStack(s.id)}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 10,
                      border: `1.5px solid ${selectedStack === s.id ? "#1A8FE3" : "#1C2833"}`,
                      background: selectedStack === s.id ? "#1A8FE315" : "#0F1F30",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      transition: "all 0.2s",
                      color: "inherit",
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{s.icon}</span>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: selectedStack === s.id ? "#1A8FE3" : "#8899AA",
                      }}
                    >
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>

              <h3 style={{ fontSize: 15, fontWeight: 600, marginTop: 24, marginBottom: 12, color: "#E8EDF2" }}>
                Security & Compliance
              </h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {COMPLIANCE.map((c) => {
                  const sel = selectedCompliance.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() =>
                        setSelectedCompliance(sel ? selectedCompliance.filter((x) => x !== c.id) : [...selectedCompliance, c.id])
                      }
                      style={{
                        padding: "8px 14px",
                        borderRadius: 20,
                        border: `1.5px solid ${sel ? "#27AE60" : "#1C2833"}`,
                        background: sel ? "#27AE6015" : "#0F1F30",
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 500,
                        color: sel ? "#27AE60" : "#8899AA",
                        transition: "all 0.2s",
                      }}
                    >
                      {sel ? "✓ " : ""}
                      {c.label}
                    </button>
                  );
                })}
              </div>

              <h3 style={{ fontSize: 15, fontWeight: 600, marginTop: 24, marginBottom: 8, color: "#E8EDF2" }}>
                Testing Coverage Target
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={testingCoverage}
                  onChange={(e) => setTestingCoverage(+e.target.value)}
                  style={{ flex: 1, accentColor: "#1A8FE3" }}
                />
                <span style={{ fontSize: 14, fontWeight: 600, color: "#1A8FE3", minWidth: 40 }}>
                  {testingCoverage}%
                </span>
              </div>

              <h3 style={{ fontSize: 15, fontWeight: 600, marginTop: 24, marginBottom: 8, color: "#E8EDF2" }}>
                Protected Paths
              </h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {protectedPaths.map((pp, i) => (
                  <span
                    key={i}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 6,
                      background: "#E74C3C18",
                      border: "1px solid #E74C3C44",
                      fontSize: 12,
                      fontFamily: "'JetBrains Mono'",
                      color: "#E74C3C",
                    }}
                  >
                    🔒 {pp}
                  </span>
                ))}
              </div>

              <button
                onClick={() => setCurrentStage(1)}
                style={{
                  marginTop: 28,
                  padding: "12px 28px",
                  borderRadius: 10,
                  border: "none",
                  fontWeight: 600,
                  fontSize: 14,
                  background: contextScore >= 50 ? "linear-gradient(135deg, #1A8FE3, #00C9A7)" : "#1C2833",
                  color: contextScore >= 50 ? "#fff" : "#5D6D7E",
                  cursor: contextScore >= 50 ? "pointer" : "default",
                  transition: "all 0.3s",
                  fontFamily: "inherit",
                }}
              >
                Continue to Organize →
              </button>
            </div>

            <div
              style={{
                background: "#0F1F30",
                borderRadius: 14,
                border: "1px solid #1C2833",
                padding: 20,
                height: "fit-content",
                position: "sticky",
                top: 0,
              }}
            >
              <h3 style={{ fontSize: 13, fontWeight: 700, color: "#5D6D7E", letterSpacing: 1, marginBottom: 16 }}>
                CONTEXT QUALITY
              </h3>
              <div style={{ position: "relative", width: 120, height: 120, margin: "0 auto 16px" }}>
                <svg viewBox="0 0 120 120" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#1C2833" strokeWidth="8" />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke={scoreColor}
                    strokeWidth="8"
                    strokeDasharray={`${contextScore * 3.27} 327`}
                    strokeLinecap="round"
                    style={{ transition: "all 0.5s" }}
                  />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 32, fontWeight: 800, color: scoreColor }}>{contextScore}</div>
                  <div style={{ fontSize: 10, color: "#5D6D7E", fontWeight: 500 }}>/ 100</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: "#8899AA", lineHeight: 1.8 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Description</span>
                  <span style={{ color: projectDesc.length > 20 ? "#27AE60" : "#E74C3C" }}>
                    {projectDesc.length > 20 ? "✓" : "○"}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Tech Stack</span>
                  <span style={{ color: selectedStack ? "#27AE60" : "#E74C3C" }}>
                    {selectedStack ? "✓" : "○"}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Compliance</span>
                  <span style={{ color: selectedCompliance.length > 0 ? "#27AE60" : "#F39C12" }}>
                    {selectedCompliance.length > 0 ? "✓" : "○"}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Security Rules</span>
                  <span style={{ color: protectedPaths.length > 0 ? "#27AE60" : "#F39C12" }}>
                    {protectedPaths.length > 0 ? "✓" : "○"}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Testing Config</span>
                  <span style={{ color: testingCoverage >= 70 ? "#27AE60" : "#F39C12" }}>
                    {testingCoverage >= 70 ? "✓" : "○"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStage === 1 && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, color: "#8E44AD" }}>
              🗂️ Organized Project Model
            </h2>
            <p style={{ fontSize: 13, color: "#5D6D7E", marginBottom: 24 }}>
              ForgeAI has structured your inputs into four categories. Review and edit before optimization.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {[
                {
                  title: "🏗️ Project Context",
                  color: "#1A8FE3",
                  items: [
                    { k: "Stack", v: STACKS.find((s) => s.id === selectedStack)?.label || "Next.js + TypeScript" },
                    { k: "Architecture", v: "Monolith (Next.js full-stack)" },
                    { k: "Database", v: "PostgreSQL + Prisma ORM" },
                    { k: "Auth", v: "NextAuth.js (credentials + SSO)" },
                    { k: "AI Provider", v: "Anthropic Claude API" },
                    { k: "Vector Store", v: "pgvector (PostgreSQL extension)" },
                    { k: "Deployment", v: "Docker → On-premise" },
                  ],
                },
                {
                  title: "📋 Requirements",
                  color: "#E67E22",
                  items: [
                    { k: "Core Feature", v: "RAG-based Q&A from company documents" },
                    { k: "Channels", v: "Web chat interface + WhatsApp (via API)" },
                    { k: "Admin Panel", v: "Document upload, usage analytics, user management" },
                    { k: "Doc Formats", v: "PDF, DOCX, TXT, CSV" },
                    { k: "Languages", v: "English + Urdu support" },
                    { k: "Features", v: "8 decomposed into atomic tasks" },
                  ],
                },
                {
                  title: "📏 Coding Standards",
                  color: "#27AE60",
                  items: [
                    { k: "TypeScript", v: "Strict mode, no 'any' types" },
                    { k: "Components", v: "Functional + Hooks, Tailwind CSS" },
                    { k: "Testing", v: `Jest + RTL, ${testingCoverage}% coverage target` },
                    { k: "Git", v: "Feature branches, conventional commits" },
                    { k: "Formatting", v: "Prettier + ESLint (auto via hooks)" },
                    { k: "Max File", v: "200 lines per component" },
                  ],
                },
                {
                  title: "🔒 Security & Compliance",
                  color: "#E74C3C",
                  items: [
                    { k: "Protected", v: protectedPaths.join(", ") },
                    { k: "Secrets", v: "No hardcoding, env vars only" },
                    {
                      k: "Compliance",
                      v:
                        selectedCompliance.map((c) => COMPLIANCE.find((x) => x.id === c)?.label).join(", ") ||
                        "SBP",
                    },
                    { k: "Packages", v: "Allowlist enforced via PreToolUse hook" },
                    { k: "Audit", v: "All Claude Code commands logged" },
                    { k: "Deploy", v: "Dev/staging only (prod blocked)" },
                  ],
                },
              ].map((cat) => (
                <div
                  key={cat.title}
                  style={{
                    background: "#0F1F30",
                    borderRadius: 12,
                    border: `1px solid ${cat.color}22`,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "12px 16px",
                      background: cat.color + "12",
                      borderBottom: `1px solid ${cat.color}22`,
                    }}
                  >
                    <span style={{ fontSize: 14, fontWeight: 700, color: cat.color }}>{cat.title}</span>
                  </div>
                  <div style={{ padding: "12px 16px" }}>
                    {cat.items.map((item, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          padding: "6px 0",
                          borderBottom: i < cat.items.length - 1 ? "1px solid #1C2833" : "none",
                        }}
                      >
                        <span style={{ fontSize: 12, color: "#5D6D7E", fontWeight: 500 }}>{item.k}</span>
                        <span
                          style={{
                            fontSize: 12,
                            color: "#C8D6E0",
                            fontWeight: 500,
                            textAlign: "right",
                            maxWidth: "60%",
                          }}
                        >
                          {item.v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button
                onClick={() => setCurrentStage(0)}
                style={{
                  padding: "10px 20px",
                  borderRadius: 10,
                  border: "1px solid #1C2833",
                  background: "transparent",
                  color: "#8899AA",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                ← Back
              </button>
              <button
                onClick={() => {
                  setCurrentStage(2);
                  runOptimization();
                }}
                style={{
                  padding: "10px 24px",
                  borderRadius: 10,
                  border: "none",
                  background: "linear-gradient(135deg, #8E44AD, #1A8FE3)",
                  color: "#fff",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Generate Context Package →
              </button>
            </div>
          </div>
        )}

        {currentStage === 2 && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, color: "#F39C12" }}>
              🧠 Context Optimization Engine
            </h2>
            <p style={{ fontSize: 13, color: "#5D6D7E", marginBottom: 24 }}>
              Transforming your project model into Claude Code's optimal format.
            </p>

            <div
              style={{
                background: "#0F1F30",
                borderRadius: 12,
                border: "1px solid #1C2833",
                padding: 20,
                marginBottom: 20,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: isOptimizing ? "#F39C12" : "#27AE60",
                  }}
                >
                  {isOptimizing ? "Optimizing..." : "✓ Optimization Complete"}
                </span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#F39C12" }}>{optimizeProgress}%</span>
              </div>
              <div style={{ height: 6, borderRadius: 3, background: "#1C2833", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    borderRadius: 3,
                    background: "linear-gradient(90deg, #F39C12, #E67E22)",
                    width: optimizeProgress + "%",
                    transition: "width 0.3s",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  marginTop: 12,
                  fontSize: 11,
                  color: "#5D6D7E",
                }}
              >
                <span>Token budgeting</span>
                <span>→</span>
                <span>Relevance filtering</span>
                <span>→</span>
                <span>Instruction layering</span>
                <span>→</span>
                <span>Anti-pattern scan</span>
                <span>→</span>
                <span>Quality scoring</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {artifacts.map((a, i) => (
                <div
                  key={i}
                  style={{
                    background: "#0F1F30",
                    borderRadius: 10,
                    border: "1px solid #F39C1222",
                    padding: "12px 16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: 1,
                    animation: "fadeIn 0.3s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 16 }}>
                      {a.type === "context"
                        ? "📄"
                        : a.type === "config"
                          ? "⚙️"
                          : a.type === "skill"
                            ? "🎯"
                            : a.type === "agent"
                              ? "🤖"
                              : a.type === "spec"
                                ? "📋"
                                : a.type === "plan"
                                  ? "🗺️"
                                  : "📦"}
                    </span>
                    <div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#E8EDF2",
                          fontFamily: "'JetBrains Mono'",
                        }}
                      >
                        {a.name}
                      </div>
                      <div style={{ fontSize: 11, color: "#5D6D7E" }}>{a.type}</div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      color: "#F39C12",
                      fontFamily: "'JetBrains Mono'",
                      fontWeight: 500,
                    }}
                  >
                    {a.tokens.toLocaleString()} tokens
                  </span>
                </div>
              ))}
            </div>

            {!isOptimizing && artifacts.length > 0 && (
              <>
                <div
                  style={{
                    marginTop: 20,
                    background: "#0F1F30",
                    borderRadius: 12,
                    border: "1px solid #27AE6044",
                    padding: 16,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#27AE60" }}>
                        ✓ Context Package Ready
                      </div>
                      <div style={{ fontSize: 12, color: "#5D6D7E", marginTop: 4 }}>
                        Total: {artifacts.reduce((a, b) => a + b.tokens, 0).toLocaleString()} tokens | 8
                        artifacts | Quality: 92/100 | 0 anti-pattern warnings
                      </div>
                    </div>
                    <button
                      onClick={() => setShowCritique(!showCritique)}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 8,
                        border: "1px solid #F39C1244",
                        background: "#F39C1210",
                        color: "#F39C12",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      {showCritique ? "Hide" : "🔍"} AI Sanity Check
                    </button>
                  </div>
                </div>

                {showCritique && (
                  <div
                    style={{
                      marginTop: 12,
                      background: "#0F1F30",
                      borderRadius: 12,
                      border: "1px solid #8E44AD44",
                      padding: 16,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#8E44AD", marginBottom: 12 }}>
                      🧐 Independent AI Critic Review
                    </div>
                    {[
                      {
                        s: "pass",
                        t: "Architecture is sound — Next.js full-stack with pgvector is a proven RAG pattern",
                      },
                      {
                        s: "pass",
                        t: "Task decomposition is well-ordered — auth before document pipeline before chat UI",
                      },
                      {
                        s: "warn",
                        t: "Consider adding a rate-limiting task for the chat API endpoint (missing from spec)",
                      },
                      {
                        s: "pass",
                        t: "Testing coverage at 80% is appropriate for an internal tool MVP",
                      },
                      {
                        s: "info",
                        t: "WhatsApp integration may require a separate task for webhook handling — monitor during execution",
                      },
                    ].map((f, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 8,
                          marginBottom: 8,
                          fontSize: 12,
                          color: "#C8D6E0",
                          lineHeight: 1.5,
                        }}
                      >
                        <span
                          style={{
                            color:
                              f.s === "pass" ? "#27AE60" : f.s === "warn" ? "#F39C12" : "#1A8FE3",
                            flexShrink: 0,
                          }}
                        >
                          {f.s === "pass" ? "✓" : f.s === "warn" ? "⚠" : "ℹ"}
                        </span>
                        {f.t}
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                  <button
                    onClick={() => setCurrentStage(1)}
                    style={{
                      padding: "10px 20px",
                      borderRadius: 10,
                      border: "1px solid #1C2833",
                      background: "transparent",
                      color: "#8899AA",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => {
                      setCurrentStage(3);
                      setTimeout(runExecution, 500);
                    }}
                    style={{
                      padding: "10px 24px",
                      borderRadius: 10,
                      border: "none",
                      background: "linear-gradient(135deg, #E74C3C, #F39C12)",
                      color: "#fff",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    ⚡ Approve & Execute →
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {currentStage === 3 && (
          <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 20 }}>
            <div
              style={{
                background: "#0F1F30",
                borderRadius: 12,
                border: "1px solid #1C2833",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid #1C2833",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 700, color: "#E74C3C" }}>⚡ Execution Queue</span>
                <span style={{ fontSize: 11, color: "#5D6D7E" }}>
                  {executingTasks.filter((t) => t.status === "completed").length}/{executingTasks.length}{" "}
                  done
                </span>
              </div>
              {[1, 2, 3, 4].map((wave) => (
                <div key={wave}>
                  <div
                    style={{
                      padding: "6px 16px",
                      background: "#0B192980",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#5D6D7E",
                      letterSpacing: 1,
                    }}
                  >
                    WAVE {wave} {wave <= 1 ? "(parallel)" : "(sequential)"}
                  </div>
                  {executingTasks
                    .filter((t) => t.wave === wave)
                    .map((task) => (
                      <div
                        key={task.id}
                        style={{
                          padding: "10px 16px",
                          borderBottom: "1px solid #1C283366",
                          background: task.status === "running" ? "#E74C3C08" : "transparent",
                          borderLeft:
                            task.status === "running" ? "3px solid #E74C3C" : "3px solid transparent",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 14 }}>
                            {task.status === "completed" ? "✅" : task.status === "running" ? "🔄" : "⏳"}
                          </span>
                          <div>
                            <div
                              style={{
                                fontSize: 12,
                                fontWeight: 600,
                                color:
                                  task.status === "running"
                                    ? "#E74C3C"
                                    : task.status === "completed"
                                      ? "#27AE60"
                                      : "#8899AA",
                              }}
                            >
                              {task.title}
                            </div>
                            <div style={{ fontSize: 10, color: "#5D6D7E", fontFamily: "'JetBrains Mono'" }}>
                              {task.files.length} files · {task.est}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ))}
            </div>

            <div
              style={{
                background: "#0A0F18",
                borderRadius: 12,
                border: "1px solid #1C2833",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "10px 16px",
                  borderBottom: "1px solid #1C2833",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: currentTaskIdx < DEMO_TASKS.length ? "#E74C3C" : "#27AE60",
                      animation: currentTaskIdx < DEMO_TASKS.length ? "pulse 1.5s infinite" : "none",
                    }}
                  />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF2" }}>{buildLabel}</span>
                </div>
                <span style={{ fontSize: 11, color: "#5D6D7E", fontFamily: "'JetBrains Mono'" }}>
                  Fresh 200K context per task
                </span>
              </div>
              <pre
                style={{
                  padding: 16,
                  margin: 0,
                  fontSize: 12,
                  fontFamily: "'JetBrains Mono'",
                  color: "#A9B7C6",
                  lineHeight: 1.6,
                  maxHeight: 460,
                  overflowY: "auto",
                  whiteSpace: "pre-wrap",
                }}
              >
                {streamedCode ||
                  "// Waiting for RAG engine task to start streaming...\n// Each task runs in a clean 200K token context window\n// with only relevant CLAUDE.md sections + task XML spec injected"}
              </pre>
              <div
                style={{
                  padding: "8px 16px",
                  borderTop: "1px solid #1C2833",
                  display: "flex",
                  gap: 16,
                  fontSize: 11,
                  color: "#5D6D7E",
                }}
              >
                <span>Tokens: ~12,400</span>
                <span>Git: 5 atomic commits</span>
                <span>Files modified: 18</span>
              </div>
            </div>

            {currentTaskIdx >= DEMO_TASKS.length && executingTasks.length > 0 && (
              <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 12 }}>
                <button
                  onClick={() => {
                    setCurrentStage(4);
                    runVerification();
                  }}
                  style={{
                    padding: "12px 28px",
                    borderRadius: 10,
                    border: "none",
                    background: "linear-gradient(135deg, #27AE60, #00C9A7)",
                    color: "#fff",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  Run Verification →
                </button>
              </div>
            )}
          </div>
        )}

        {currentStage === 4 && verificationResults && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, color: "#27AE60" }}>
              ✅ Three-Layer Verification
            </h2>
            <p style={{ fontSize: 13, color: "#5D6D7E", marginBottom: 24 }}>
              Independent verification pipeline — no single agent's judgment is trusted alone.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              <div
                style={{
                  background: "#0F1F30",
                  borderRadius: 12,
                  border: "1px solid #27AE6044",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "12px 16px",
                    background: "#27AE6012",
                    borderBottom: "1px solid #27AE6022",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#27AE60" }}>Layer 1: Automated</div>
                  <div style={{ fontSize: 11, color: "#5D6D7E" }}>Builder Agent (same session)</div>
                </div>
                <div style={{ padding: 16 }}>
                  {Object.entries(verificationResults.layer1)
                    .filter(([k]) => k !== "status")
                    .map(([k, v]) => (
                      <div
                        key={k}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          padding: "8px 0",
                          borderBottom: "1px solid #1C283366",
                        }}
                      >
                        <span style={{ fontSize: 12, color: "#8899AA", textTransform: "capitalize" }}>
                          {k}
                        </span>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#27AE60",
                            fontFamily: "'JetBrains Mono'",
                          }}
                        >
                          ✓ {v}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div
                style={{
                  background: "#0F1F30",
                  borderRadius: 12,
                  border: "1px solid #1A8FE344",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "12px 16px",
                    background: "#1A8FE312",
                    borderBottom: "1px solid #1A8FE322",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#1A8FE3" }}>Layer 2: AI Review</div>
                  <div style={{ fontSize: 11, color: "#5D6D7E" }}>Independent Reviewer (separate session)</div>
                </div>
                <div style={{ padding: 16 }}>
                  {verificationResults.layer2.findings.map((f, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 6,
                        marginBottom: 10,
                        fontSize: 11,
                        color: "#C8D6E0",
                        lineHeight: 1.5,
                      }}
                    >
                      <span
                        style={{
                          color: f.severity === "pass" ? "#27AE60" : "#F39C12",
                          flexShrink: 0,
                          marginTop: 1,
                        }}
                      >
                        {f.severity === "pass" ? "✓" : "⚠"}
                      </span>
                      {f.msg}
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: "#0F1F30",
                  borderRadius: 12,
                  border: "1px solid #8E44AD44",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "12px 16px",
                    background: "#8E44AD12",
                    borderBottom: "1px solid #8E44AD22",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#8E44AD" }}>Layer 3: Human Gate</div>
                  <div style={{ fontSize: 11, color: "#5D6D7E" }}>Your review & approval</div>
                </div>
                <div style={{ padding: 16 }}>
                  <div style={{ fontSize: 12, color: "#C8D6E0", lineHeight: 1.8, marginBottom: 16 }}>
                    <div>📁 18 files generated across 8 tasks</div>
                    <div>🔀 8 atomic git commits</div>
                    <div>📊 All acceptance criteria met</div>
                    <div>⚠️ 1 minor UX suggestion from reviewer</div>
                    <div>🔒 0 security violations</div>
                    <div>📈 Test coverage: 84% (target: 80%)</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <button
                      style={{
                        padding: "10px 16px",
                        borderRadius: 8,
                        border: "none",
                        background: "linear-gradient(135deg, #27AE60, #00C9A7)",
                        color: "#fff",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      ✅ Approve & Deploy
                    </button>
                    <button
                      style={{
                        padding: "10px 16px",
                        borderRadius: 8,
                        border: "1px solid #F39C1244",
                        background: "#F39C1210",
                        color: "#F39C12",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      🔄 Request Changes
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 24,
                background: "#0F1F30",
                borderRadius: 14,
                border: "1px solid #00C9A744",
                padding: 24,
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, color: "#00C9A7", marginBottom: 16 }}>
                📦 Project Output
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 16 }}>
                {[
                  {
                    icon: "💻",
                    title: "Working Codebase",
                    desc: "18 files, Next.js + TypeScript, ready to deploy",
                  },
                  {
                    icon: "📖",
                    title: "Documentation",
                    desc: "Plain-English guide: what was built and how it works",
                  },
                  {
                    icon: "🔧",
                    title: "Maintenance Guide",
                    desc: "Troubleshooting, common issues, how to extend",
                  },
                  {
                    icon: "🚀",
                    title: "Deploy Instructions",
                    desc: "Docker compose, env setup, step-by-step",
                  },
                ].map((o, i) => (
                  <div
                    key={i}
                    style={{
                      background: "#0B192980",
                      borderRadius: 10,
                      padding: 16,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{o.icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF2", marginBottom: 4 }}>
                      {o.title}
                    </div>
                    <div style={{ fontSize: 11, color: "#5D6D7E", lineHeight: 1.4 }}>{o.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentStage === 4 && !verificationResults && (
          <div style={{ color: "#5D6D7E", textAlign: "center", padding: 40 }}>
            Run verification from the Execute stage after all tasks complete.
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1C2833; border-radius: 3px; }
        textarea:focus { border-color: #1A8FE3 !important; }
        button:hover { filter: brightness(1.1); }
      `}</style>
    </div>
  );
}
