"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { X, Send, Bot, User, Sparkles, RotateCcw } from "lucide-react";
import { generateLocalChatResponse } from "@/lib/chat/local-engine";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

// Limites iguais aos do back-end (route.ts)
const MAX_MESSAGES = 20;
const MAX_CHARS = 2000;

const INITIAL_WELCOME: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Paz e bem! Sou o assistente virtual das Obras Sociais Pe. Romeu da Fonte. Posso tirar dúvidas sobre o objetivo da obra, nossos projetos sociais, o Ambulatório Santa Luzia, doações, voluntariado e contatos. Como posso ajudar você hoje?",
};

const QUICK_QUESTIONS = [
  "Qual o objetivo da obra?",
  "Quais são os projetos?",
  "Como posso doar?",
  "Quero ser voluntário",
  "Qual o endereço?",
];

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_WELCOME]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Cancela a requisição em andamento se o componente for desmontado
  useEffect(() => () => abortRef.current?.abort(), []);

  const resetChat = () => {
    abortRef.current?.abort();
    setIsLoading(false);
    setMessages([INITIAL_WELCOME]);
    setInput("");
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim().slice(0, MAX_CHARS);
    if (!text || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    const nextHistory = [...messages, userMessage].slice(-MAX_MESSAGES);
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let assistantId: string | null = null;

    try {
      const historyPayload = nextHistory.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyPayload }),
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type") || "";
      if (!response.ok || contentType.includes("text/html")) {
        throw new Error("Resposta inválida do servidor");
      }

      const id = crypto.randomUUID();
      assistantId = id;
      setMessages((prev) => [...prev, { id, role: "assistant", content: "" }]);

      let assistantText = "";
      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          assistantText += decoder.decode(value, { stream: true });

          if (
            assistantText.trim().startsWith("<!DOCTYPE") ||
            assistantText.trim().startsWith("<html")
          ) {
            throw new Error("HTML recebido");
          }

          const current = assistantText;
          setMessages((prev) =>
            prev.map((msg) => (msg.id === id ? { ...msg, content: current } : msg))
          );
        }
      } else {
        assistantText = await response.text();
        if (
          assistantText.trim().startsWith("<!DOCTYPE") ||
          assistantText.trim().startsWith("<html")
        ) {
          throw new Error("HTML recebido");
        }
        setMessages((prev) =>
          prev.map((msg) => (msg.id === id ? { ...msg, content: assistantText } : msg))
        );
      }

      if (!assistantText.trim()) {
        throw new Error("Resposta vazia do servidor");
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") return;

      const fallback = generateLocalChatResponse(
        nextHistory.map((m) => ({ role: m.role, content: m.content }))
      );

      setMessages((prev) => {
        const bubble = assistantId ? prev.find((m) => m.id === assistantId) : undefined;

        if (
          bubble &&
          bubble.content &&
          !bubble.content.trim().startsWith("<!DOCTYPE") &&
          !bubble.content.trim().startsWith("<html")
        ) {
          return prev;
        }
        if (bubble) {
          return prev.map((m) => (m.id === assistantId ? { ...m, content: fallback } : m));
        }
        return [...prev, { id: crypto.randomUUID(), role: "assistant", content: fallback }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const lastMessage = messages[messages.length - 1];
  const showTyping =
    isLoading && (lastMessage?.role === "user" || lastMessage?.content === "");

  return (
    <>
      {/* Botão Flutuante do Chatbot */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Fechar assistente virtual" : "Abrir assistente virtual"}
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
        <span className="text-xs font-semibold pr-1 hidden sm:inline">
          Assistente Pe. Romeu
        </span>
        <span className="relative flex h-2 w-2 mr-1">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
      </button>

      {/* Janela do Chat */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-50 w-[340px] max-w-[90vw] h-[480px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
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
                <span className="text-[10px] text-blue-200">
                  Online • Obras Sociais
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label="Reiniciar conversa"
                  title="Nova conversa"
                  className="p-1 text-blue-200 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fechar chat"
                className="p-1 text-blue-200 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mensagens */}
          <div className="flex-1 p-3.5 overflow-y-auto flex flex-col gap-2.5 bg-slate-50 text-xs">
            {messages
              .filter((msg) => !(msg.role === "assistant" && msg.content === ""))
              .map((msg) => (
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
                    className={`max-w-[78%] p-2.5 rounded-2xl leading-relaxed whitespace-pre-wrap break-words ${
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
            {showTyping && (
              <div className="flex gap-2 items-center text-slate-400 text-[11px] italic">
                <Bot className="w-3.5 h-3.5 text-[#1b2a56]" />
                <span>Digitando resposta...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Perguntas Rápidas */}
          <div className="px-3 py-1.5 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isLoading}
                onClick={() => sendMessage(q)}
                className="text-[10px] px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 text-slate-600 rounded-lg whitespace-nowrap cursor-pointer transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Campo de texto */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-1.5"
          >
            <input
              type="text"
              value={input}
              maxLength={MAX_CHARS}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua dúvida..."
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#1a2d5a]"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Enviar mensagem"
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
