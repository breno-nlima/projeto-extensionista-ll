"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { MessageSquare, X, Send, Bot, User, Sparkles } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Paz e bem! Sou o assistente virtual das Obras Sociais Pe. Romeu da Fonte. Como posso ajudar você hoje?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userText,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Erro na resposta do servidor");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      const assistantId = (Date.now() + 1).toString();
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "" },
      ]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          assistantText += chunk;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId ? { ...msg, content: assistantText } : msg
            )
          );
        }
      } else {
        const text = await response.text();
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: text } : msg
          )
        );
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          role: "assistant",
          content:
            "Agradecemos seu contato! Você pode obter mais informações também pela nossa secretaria no telefone (81) 3227-0482.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickQuestions = [
    "Como posso doar?",
    "Quero ser voluntário",
    "Qual o endereço?",
  ];

  return (
    <>
      {/* Botão Flutuante do Chatbot */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 z-50 p-2 sm:px-3 sm:py-2 bg-[#1b2a56] hover:bg-[#162347] text-white rounded-full shadow-xl active:scale-95 transition-all flex items-center gap-2 cursor-pointer border border-blue-400/30"
        title="Assistente Virtual Pe. Romeu"
      >
        <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-blue-100/20 border border-blue-300/40">
          <Image
            src="/logo-padre-romeu.png"
            alt="Assistente Pe. Romeu"
            width={32}
            height={32}
            className="w-full h-full object-contain"
          />
        </div>
        <span className="text-xs font-semibold pr-1 hidden sm:inline">Assistente Pe. Romeu</span>
        <span className="relative flex h-2 w-2 mr-1">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
      </button>

      {/* Janela Modal do Chat */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-50 w-[340px] max-w-[90vw] h-[480px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-fadeIn">
          {/* Cabeçalho */}
          <div className="bg-[#1b2a56] text-white p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-white/10 border border-white/20">
                <Image
                  src="/logo-padre-romeu.png"
                  alt="Pe. Romeu"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="leading-tight">
                <h3 className="text-xs font-bold flex items-center gap-1">
                  <span>Assistente Virtual Pe. Romeu</span>
                  <Sparkles className="w-3 h-3 text-amber-300" />
                </h3>
                <span className="text-[10px] text-blue-200">Online • Obras Sociais</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 text-blue-200 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mensagens */}
          <div className="flex-1 p-3.5 overflow-y-auto flex flex-col gap-2.5 bg-slate-50 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 border border-blue-200 mt-0.5">
                    <Image
                      src="/logo-padre-romeu.png"
                      alt="Pe. Romeu"
                      width={24}
                      height={24}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div
                  className={`max-w-[75%] p-2.5 rounded-2xl leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#1b2a56] text-white rounded-br-xs"
                      : "bg-white text-slate-800 border border-slate-200 shadow-xs rounded-bl-xs"
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-[#1b2a56] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-2 items-center text-slate-400 text-[11px] italic">
                <Bot className="w-3.5 h-3.5 text-[#1b2a56]" />
                <span>Digitando resposta...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Perguntas Rápidas */}
          <div className="px-3 py-1.5 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-none">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setInput(q);
                }}
                className="text-[10px] px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 rounded-lg whitespace-nowrap cursor-pointer transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-1.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua dúvida..."
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#1a2d5a]"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2 bg-[#1b2a56] hover:bg-[#162347] disabled:opacity-50 text-white rounded-xl cursor-pointer transition-all"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
