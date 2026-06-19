import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import { sendFitnessChat } from "../services/aiService";
import { Sparkles, Send, Copy, Check, Bot, User, AlertTriangle } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";

export default function AIFitnessChat() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your AI fitness coach. Ask me anything about workouts, nutrition, recovery, or general fitness." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg || loading) return;
    setInput("");
    const userMsg = { role: "user", content: msg };
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMsg, { role: "assistant", content: "" }]);
    setLoading(true);
    try {
      const data = await sendFitnessChat(msg, history);
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: "assistant", content: data.reply || "No response received." };
        return copy;
      });
    } catch (err) {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: "assistant", content: "Error: " + err.message };
        return copy;
      });
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } };

  const copyMessage = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <PageHeader title="AI Fitness Coach" description="Chat with Gemini-powered fitness assistant">
        <Sparkles className="text-primary" size={20} />
      </PageHeader>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-primary" />
              </div>
            )}
            <div className={`max-w-[80%] ${msg.role === "user" ? "order-first" : ""}`}>
              <div className={`p-4 rounded-2xl ${
                msg.role === "user"
                  ? "bg-primary text-primary-content rounded-br-md"
                  : "bg-base-200 rounded-bl-md"
              }`}>
                {msg.content === "" && msg.role === "assistant" ? (
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                )}
              </div>
              {msg.content && (
                <div className="flex gap-2 mt-1 px-1">
                  <button onClick={() => copyMessage(msg.content, i)} className="text-xs text-base-content/30 hover:text-base-content/60 flex items-center gap-1">
                    {copiedIndex === i ? <Check size={12} /> : <Copy size={12} />}
                    {copiedIndex === i ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                <User size={16} className="text-primary-content" />
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-3 shadow-sm">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about workouts, nutrition, recovery..."
            className="textarea textarea-bordered flex-1 min-h-[44px] max-h-[120px] resize-none"
            rows={1}
            disabled={loading}
          />
          <button onClick={handleSend} disabled={loading || !input.trim()} className="btn btn-primary btn-square">
            {loading ? <span className="loading loading-spinner loading-xs" /> : <Send size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}
