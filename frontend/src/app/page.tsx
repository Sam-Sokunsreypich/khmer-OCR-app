"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";

const API = "http://localhost:8000";

type Result = {
  text: string;
  inference_ms: number;
  image_size: string;
  device: string;
};

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function Spinner() {
  return (
    <div className="animate-spin-slow" style={{
      width: 40, height: 40, border: "3px solid #2a2a2a",
      borderTop: "3px solid var(--gold)", borderRadius: "50%"
    }} />
  );
}

export default function Home() {
  const [preview, setPreview]   = useState<string | null>(null);
  const [file, setFile]         = useState<File | null>(null);
  const [result, setResult]     = useState<Result | null>(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [copied, setCopied]     = useState(false);

  const onDrop = useCallback((accepted: File[]) => {
    if (!accepted.length) return;
    const f = accepted[0];
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { "image/*": [] }, multiple: false
  });

  async function runOCR() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${API}/ocr`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OCR failed");
      setResult(data);
    } catch (e: any) {
      setError(e.message || "Could not connect to backend. Is it running?");
    } finally {
      setLoading(false);
    }
  }

  function copyText() {
    if (!result?.text) return;
    navigator.clipboard.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function reset() {
    setPreview(null); setFile(null);
    setResult(null); setError(null);
  }

  return (
    <main style={{ minHeight: "100vh", background: "var(--dark)", padding: "0 0 80px" }}>

      {/* Header */}
      <header style={{
        borderBottom: "1px solid #1e1e1e",
        padding: "24px 40px",
        display: "flex", alignItems: "center", gap: 16,
        background: "var(--dark-2)"
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: "linear-gradient(135deg, var(--gold), #8b6914)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20
        }}>ក</div>
        <div>
          <h1 style={{
            fontFamily: "Hanuman, serif", fontSize: 22,
            color: "var(--gold)", letterSpacing: 1
          }}>Khmer OCR</h1>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
            AI-powered Khmer text recognition
          </p>
        </div>
      </header>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px" }}>

        {/* Title */}
        <div style={{ textAlign: "center", marginBottom: 48 }} className="animate-fade-up">
          <h2 style={{
            fontFamily: "Hanuman, serif",
            fontSize: "clamp(28px, 5vw, 48px)",
            background: "linear-gradient(135deg, var(--gold-light), var(--gold), #8b6914)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            backgroundSize: "200%", animation: "shimmer 3s linear infinite",
            marginBottom: 12
          }}>ស្កែនអក្សរខ្មែរ</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 15 }}>
            Upload an image containing Khmer text — get the extracted text instantly
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: preview ? "1fr 1fr" : "1fr", gap: 24 }}>

          {/* Upload Zone */}
          <div>
            <div
              {...getRootProps()}
              style={{
                border: `2px dashed ${isDragActive ? "var(--gold)" : "#2a2a2a"}`,
                borderRadius: 16,
                padding: 40,
                textAlign: "center",
                cursor: "pointer",
                background: isDragActive ? "rgba(201,168,76,0.05)" : "var(--dark-2)",
                transition: "all 0.2s ease",
                minHeight: 300,
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: 16
              }}
            >
              <input {...getInputProps()} />

              {preview ? (
                <img
                  src={preview} alt="preview"
                  style={{ maxWidth: "100%", maxHeight: 280, borderRadius: 10, objectFit: "contain" }}
                />
              ) : (
                <>
                  <div style={{
                    width: 64, height: 64, borderRadius: 16,
                    background: "var(--dark-3)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 28, border: "1px solid #2a2a2a"
                  }}>📄</div>
                  <div>
                    <p style={{ color: "var(--text)", fontSize: 16, marginBottom: 6 }}>
                      {isDragActive ? "Drop it here!" : "Drop your image here"}
                    </p>
                    <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
                      or click to browse — JPG, PNG, WEBP
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Action buttons */}
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
              {file && (
                <button onClick={reset} style={{
                  flex: 1, padding: "12px 0", borderRadius: 10,
                  background: "var(--dark-3)", border: "1px solid #2a2a2a",
                  color: "var(--text-muted)", cursor: "pointer", fontSize: 14
                }}>Clear</button>
              )}
              <button
                onClick={runOCR}
                disabled={!file || loading}
                style={{
                  flex: 2, padding: "12px 0", borderRadius: 10, border: "none",
                  background: file && !loading
                    ? "linear-gradient(135deg, var(--gold), #8b6914)"
                    : "var(--dark-3)",
                  color: file && !loading ? "#0d0d0d" : "var(--text-muted)",
                  fontWeight: 700, fontSize: 15, cursor: file && !loading ? "pointer" : "not-allowed",
                  transition: "all 0.2s ease",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                }}
              >
                {loading ? <><Spinner /> Scanning...</> : "Scan Text →"}
              </button>
            </div>
          </div>

          {/* Result Panel */}
          {(result || error || loading) && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }} className="animate-fade-up">

              {/* OCR Result */}
              <div style={{
                background: "var(--dark-2)", borderRadius: 16,
                border: "1px solid #2a2a2a", overflow: "hidden", flex: 1
              }}>
                <div style={{
                  padding: "14px 20px",
                  borderBottom: "1px solid #1e1e1e",
                  display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>
                    Extracted Text
                  </span>
                  {result && (
                    <button onClick={copyText} style={{
                      background: "var(--dark-3)", border: "1px solid #2a2a2a",
                      color: copied ? "var(--gold)" : "var(--text-muted)",
                      borderRadius: 8, padding: "6px 12px", cursor: "pointer",
                      fontSize: 12, display: "flex", alignItems: "center", gap: 6
                    }}>
                      <CopyIcon /> {copied ? "Copied!" : "Copy"}
                    </button>
                  )}
                </div>

                <div style={{ padding: 20, minHeight: 180 }}>
                  {loading && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, paddingTop: 40 }}>
                      <Spinner />
                      <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Analyzing image...</p>
                    </div>
                  )}
                  {error && (
                    <div style={{
                      background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.3)",
                      borderRadius: 10, padding: 16, color: "#f87171", fontSize: 14
                    }}>
                      ⚠️ {error}
                    </div>
                  )}
                  {result && (
                    <p style={{
                      fontFamily: "Hanuman, serif", fontSize: 20,
                      lineHeight: 1.9, color: "var(--text)", wordBreak: "break-word"
                    }}>
                      {result.text || <span style={{ color: "var(--text-muted)", fontFamily: "inherit" }}>(No text detected)</span>}
                    </p>
                  )}
                </div>
              </div>

              {/* Stats */}
              {result && (
                <div style={{
                  display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10
                }}>
                  {[
                    { label: "Speed",  value: `${result.inference_ms}ms` },
                    { label: "Size",   value: result.image_size },
                    { label: "Device", value: result.device.toUpperCase() },
                  ].map(s => (
                    <div key={s.label} style={{
                      background: "var(--dark-2)", borderRadius: 10,
                      border: "1px solid #1e1e1e", padding: "12px 14px", textAlign: "center"
                    }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "var(--gold)" }}>{s.value}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        

      </div>
    </main>
  );
}
