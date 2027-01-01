import { useEffect, useRef, useState } from "react";
import { post } from "./api";

type Msg = { role: "user" | "assistant"; content: string };

const WELCOME: Msg = { role: "assistant", content: "هلا! أنا مساعد موساشي 🤖\nاسألني عن التنصيب، كود الربط، الدخول للوحة، أو أي مشكلة تواجهها — أرشدك خطوة بخطوة." };
const QUICK = ["كيف أنصّب البوت؟", "الكود ما يظهر", "البوت انفصل، ما الحل؟", "كيف أدخل لوحتي؟"];

/** أداة عائمة للمساعد الذكي — متاحة في كل صفحات الموقع. */
export function Assistant() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([WELCOME]);
  const listRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) window.setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }), 40);
  }, [msgs, busy, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      closeRef.current?.focus();
      return;
    }
    if (wasOpen.current) fabRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>("button, input")].filter((el) => !el.hasAttribute("disabled"));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    const history = msgs.filter((m) => m !== WELCOME).slice(-6);
    setMsgs((m) => [...m, { role: "user", content: q }]);
    setInput("");
    setBusy(true);
    try {
      const res = await post<{ reply: string; source: string }>("/api/assistant", { question: q, history });
      setMsgs((m) => [...m, { role: "assistant", content: res.reply }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "assistant", content: e instanceof Error && e.message ? `⚠️ ${e.message}` : "⚠️ تعذّر الوصول للمساعد الآن." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {!open && (
        <button ref={fabRef} className="mu-ai-fab" type="button" aria-label="افتح مساعد موساشي" aria-expanded={false} aria-controls="mu-ai-panel" onClick={() => setOpen(true)}>
          🤖<span className="mu-ai-fab-label">مساعد</span>
        </button>
      )}
      {open && (
        <section ref={panelRef} className="mu-ai-panel" id="mu-ai-panel" role="dialog" aria-modal="true" aria-labelledby="mu-ai-title">
          <header className="mu-ai-head">
            <div className="mu-ai-title" id="mu-ai-title"><span className="mu-ai-dot" /> مساعد موساشي الذكي</div>
            <button ref={closeRef} className="mu-ai-close" type="button" aria-label="إغلاق المساعد" onClick={() => setOpen(false)}>✕</button>
          </header>
          <div className="mu-ai-list" ref={listRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`mu-ai-msg ${m.role}`}>
                {m.content.split("\n").map((line, j) => (
                  <p key={j}>{line || "\u00A0"}</p>
                ))}
              </div>
            ))}
            {busy && <div className="mu-ai-msg assistant mu-ai-typing" role="status"><p>يكتب الآن…</p></div>}
          </div>
          <div className="mu-ai-quick">
            {QUICK.map((q) => (
              <button key={q} type="button" disabled={busy} onClick={() => void send(q)}>{q}</button>
            ))}
          </div>
          <form
            className="mu-ai-form"
            onSubmit={(e) => { e.preventDefault(); void send(input); }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك هنا…"
              maxLength={500}
              aria-label="سؤالك للمساعد"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="إرسال">➤</button>
          </form>
        </section>
      )}
    </>
  );
}
