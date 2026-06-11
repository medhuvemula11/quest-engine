"use client";

import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [game, setGame] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState<any[]>([]);

  async function sendPrompt(prompt: string) {
    if (!prompt) return;

    setLoading(true);

    const res = await fetch("/api/story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    const data = await res.json();

    setGame(data);

    setLog((prev) => [
      {
        text: data.story,
        time: new Date().toLocaleTimeString(),
        event: data.event,
      },
      ...prev,
    ]);

    setLoading(false);
    setInput("");
  }

  return (
    <main className="root">

      <div className="gridBG" />

      {/* TOP BAR */}
      <div className="topbar">
        <div>NEURAL SIMULATION ENGINE</div>
        <div>STATUS: {loading ? "RUNNING" : "STABLE"}</div>
        <div>MODE: ACTIVE</div>
      </div>

      <h1 className="title">QUEST ENGINE</h1>

      {/* =======================
          NEW LAYOUT ORDER:
          LEFT = WORLD STATE
          CENTER = STORY
          RIGHT = LOG
         ======================= */}
      <div className="layout">

        {/* LEFT: WORLD STATE */}
        <div className="visualCore">

          <div className="glow" />

          <div className="coreContent">
            <div className="label">WORLD STATE</div>

            <div className="big">
              {game?.event || "INITIALIZING SIMULATION"}
            </div>

            <div className="small">
              {game?.genre || "unknown environment"}
            </div>
          </div>

        </div>

        {/* CENTER: MAIN STORY + INPUT */}
        <div className="panel center">

          <div className="story">
            {game?.story || "Awaiting input stream..."}
          </div>

          <div className="choices">
            {game?.choices?.map((c: string, i: number) => (
              <button key={i} onClick={() => sendPrompt(c)}>
                {c}
              </button>
            ))}
          </div>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={game?.inputHint || "type action..."}
          />

          <button onClick={() => sendPrompt(input)}>EXECUTE</button>

          {loading && (
            <div className="loading">processing simulation...</div>
          )}
        </div>

        {/* RIGHT: LOG */}
        <div className="panel right">

          <div className="logTitle">MEMORY STREAM</div>

          {log.map((l, i) => (
            <div key={i} className="logItem">
              <div className="time">{l.time}</div>
              <div>{l.text}</div>
            </div>
          ))}

        </div>

      </div>

      <style>{`
        .root {
          min-height: 100vh;
          background: #000;
          color: white;
          font-family: monospace;
          overflow: hidden;
        }

        .gridBG {
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
          opacity: 0.2;
        }

        .topbar {
          display: flex;
          justify-content: space-between;
          padding: 14px 18px;
          font-size: 12px;
          opacity: 0.75;
          border-bottom: 1px solid #1f1f1f;
        }

        .title {
          font-size: 38px;
          letter-spacing: 8px;
          padding: 18px;
          text-shadow: 2px 0 #00ffff, -2px 0 #ff00ff;
        }

        .layout {
          display: grid;
          grid-template-columns: 1.2fr 2fr 1.3fr;
          gap: 14px;
          padding: 16px;
          height: calc(100vh - 120px);
        }

        .panel {
          border: 1px solid #1f1f1f;
          background: rgba(255,255,255,0.02);
          padding: 14px;
        }

        /* ======================
           LEFT WORLD STATE
           ====================== */

        .visualCore {
          position: relative;
          border: 1px solid #2a2a2a;
          background: rgba(255,255,255,0.02);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          box-shadow: inset 0 0 80px rgba(0,255,255,0.06);
        }

        .glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            circle at center,
            rgba(0, 255, 255, 0.45),
            rgba(255, 0, 200, 0.12),
            transparent 70%
          );
          animation: pulse 2.5s infinite;
        }

        .coreContent {
          position: relative;
          text-align: center;
          z-index: 2;
        }

        .label {
          font-size: 12px;
          opacity: 0.6;
        }

        .big {
          font-size: 28px;
          margin-top: 10px;
          color: #00ffff;
          text-shadow: 0 0 12px rgba(0,255,255,0.8);
        }

        .small {
          font-size: 14px;
          opacity: 0.7;
          margin-top: 6px;
        }

        /* ======================
           CENTER STORY PANEL
           ====================== */

        .center {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .story {
          min-height: 180px;
          padding: 10px;
          border: 1px solid #2a2a2a;
        }

        .choices button {
          width: 100%;
          padding: 10px;
          margin-top: 6px;
          background: black;
          border: 1px solid #333;
          color: white;
        }

        input {
          padding: 12px;
          background: black;
          border: 1px solid #333;
          color: white;
        }

        button {
          padding: 12px;
          background: black;
          border: 1px solid #555;
          color: white;
        }

        /* ======================
           RIGHT LOG
           ====================== */

        .right {
          overflow-y: auto;
        }

        .logTitle {
          font-size: 13px;
          opacity: 0.6;
          margin-bottom: 10px;
        }

        .logItem {
          border: 1px solid #2a2a2a;
          padding: 10px;
          margin-bottom: 10px;
          font-size: 12px;
        }

        .time {
          font-size: 10px;
          opacity: 0.5;
          margin-bottom: 4px;
        }

        /* ANIMATION */
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.35; }
          50% { transform: scale(1.05); opacity: 0.75; }
          100% { transform: scale(1); opacity: 0.35; }
        }
      `}</style>

    </main>
  );
}