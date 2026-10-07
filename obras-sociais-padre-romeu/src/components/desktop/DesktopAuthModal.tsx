"use client";

import React, { useState } from "react";
import Logo from "../Logo";
import { ArrowLeft, CheckCircle2, X } from "lucide-react";

export type AuthView =
  | "beneficiario"
  | "recuperacao"
  | "verificacao-codigo"
  | "nova-senha"
  | "cadastro-beneficiario"
  | "cadastro-pastoral";

interface DesktopAuthModalProps {
  initialView: AuthView;
  isOpen: boolean;
  onClose: () => void;
}

export default function DesktopAuthModal({
  initialView,
  isOpen,
  onClose,
}: DesktopAuthModalProps) {
  const [currentView, setCurrentView] = useState<AuthView>(initialView);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Estados dos formulários
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [emailRecovery, setEmailRecovery] = useState("");
  const [code, setCode] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  // Formulário de Cadastro Beneficiário e Pastoral
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [tel1, setTel1] = useState("");
  const [tel2, setTel2] = useState("");
  const [cep, setCep] = useState("");
  const [rua, setRua] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [username, setUsername] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmaSenha, setConfirmaSenha] = useState("");
  const [pastoralAgente, setPastoralAgente] = useState("Meu Renascer");
  const [emailOpcional, setEmailOpcional] = useState("");

  // Atualiza ao abrir
  React.useEffect(() => {
    if (isOpen) {
      setCurrentView(initialView);
      setSuccessMsg(null);
    }
  }, [isOpen, initialView]);

  if (!isOpen) return null;

  const showNotification = (msg: string, nextView?: AuthView) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
      if (nextView) {
        setCurrentView(nextView);
      } else {
        onClose();
      }
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-y-auto flex flex-col p-6 sm:p-8">
        {/* Botão de Fechar Modal */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
          title="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Notificação de Sucesso */}
        {successMsg && (
          <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 1. TELA: Área do Beneficiário (Login) */}
        {currentView === "beneficiario" && (
          <div className="flex flex-col">
            <div className="flex items-center mb-4">
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1a2d5a] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>voltar</span>
              </button>
            </div>

            <div className="flex justify-center mb-3">
              <Logo size="md" />
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1a2d5a] mb-6">
              Área do Beneficiário
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showNotification("Login realizado com sucesso!");
              }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Nome</label>
                <input
                  type="text"
                  required
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="Digite seu usuário ou nome"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">senha</label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div className="flex flex-col gap-1.5 text-xs text-blue-600 mt-2">
                <button
                  type="button"
                  onClick={() => setCurrentView("cadastro-beneficiario")}
                  className="text-left hover:underline cursor-pointer"
                >
                  criar conta de beneficiário
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView("cadastro-pastoral")}
                  className="text-left hover:underline cursor-pointer"
                >
                  criar conta de pastoral
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView("recuperacao")}
                  className="text-left hover:underline cursor-pointer"
                >
                  Esqueceu a senha
                </button>
              </div>

              <button
                type="submit"
                className="w-full mt-3 py-3 rounded-full bg-[#1b2a56] hover:bg-[#162347] text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Login
              </button>
            </form>
          </div>
        )}

        {/* 2. TELA: confirmação do e-mail */}
        {currentView === "recuperacao" && (
          <div className="flex flex-col">
            <div className="flex items-center mb-4">
              <button
                type="button"
                onClick={() => setCurrentView("beneficiario")}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1a2d5a] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>voltar</span>
              </button>
            </div>

            <div className="flex justify-center mb-3">
              <Logo size="md" />
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1a2d5a] mb-2">
              confirmação do e-mail
            </h2>
            <p className="text-xs text-slate-500 text-center mb-6">
              Digite seu e-mail para criar uma nova senha
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showNotification("Código enviado com sucesso!", "verificacao-codigo");
              }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">E-mail</label>
                <input
                  type="email"
                  required
                  value={emailRecovery}
                  onChange={(e) => setEmailRecovery(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-3 py-3 rounded-full bg-[#1b2a56] hover:bg-[#162347] text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer"
              >
                enviar
              </button>
            </form>
          </div>
        )}

        {/* 3. TELA: confirmação do código */}
        {currentView === "verificacao-codigo" && (
          <div className="flex flex-col">
            <div className="flex items-center mb-4">
              <button
                type="button"
                onClick={() => setCurrentView("recuperacao")}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1a2d5a] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>voltar</span>
              </button>
            </div>

            <div className="flex justify-center mb-3">
              <Logo size="md" />
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1a2d5a] mb-2">
              confirmação do código
            </h2>
            <p className="text-xs text-slate-500 text-center mb-6">
              Digite o código que enviamos para seu E-mail
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showNotification("Código verificado!", "nova-senha");
              }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">código</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Digite o código de 6 dígitos"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 tracking-widest text-center font-bold"
                />
              </div>

              <button
                type="button"
                onClick={() => showNotification("Novo código reenviado com sucesso!")}
                className="text-xs text-blue-600 hover:underline text-left cursor-pointer"
              >
                Reenviar código
              </button>

              <button
                type="submit"
                className="w-full mt-3 py-3 rounded-full bg-[#1b2a56] hover:bg-[#162347] text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer"
              >
                enviar
              </button>
            </form>
          </div>
        )}

        {/* 4. TELA: Recuperação de senha (Nova Senha) */}
        {currentView === "nova-senha" && (
          <div className="flex flex-col">
            <div className="flex items-center mb-4">
              <button
                type="button"
                onClick={() => setCurrentView("verificacao-codigo")}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1a2d5a] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>voltar</span>
              </button>
            </div>

            <div className="flex justify-center mb-3">
              <Logo size="md" />
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1a2d5a] mb-6">
              Recuperação de senha
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showNotification("Senha redefinida com sucesso!", "beneficiario");
              }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Nova senha</label>
                <input
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Digite sua nova senha"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Confirme a senha</label>
                <input
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Confirme sua nova senha"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-3 py-3 rounded-full bg-[#1b2a56] hover:bg-[#162347] text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer"
              >
                criar
              </button>
            </form>
          </div>
        )}

        {/* 5. TELA: Cadastro de beneficiário */}
        {currentView === "cadastro-beneficiario" && (
          <div className="flex flex-col">
            <div className="flex items-center mb-4">
              <button
                type="button"
                onClick={() => setCurrentView("beneficiario")}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1a2d5a] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>voltar</span>
              </button>
            </div>

            <div className="flex justify-center mb-2">
              <Logo size="md" />
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1a2d5a] mb-6">
              Cadastro de beneficiário
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showNotification("Cadastro de beneficiário realizado!", "beneficiario");
              }}
              className="flex flex-col gap-6"
            >
              {/* Seção Dados pessoais */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider mb-3">
                  Dados pessoais
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Nome Completo</label>
                    <input
                      type="text"
                      required
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">CPF</label>
                      <input
                        type="text"
                        required
                        value={cpf}
                        onChange={(e) => setCpf(e.target.value)}
                        placeholder="000.000.000-00"
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Data de nascimento</label>
                      <input
                        type="date"
                        required
                        value={nascimento}
                        onChange={(e) => setNascimento(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Telefone 1</label>
                      <input
                        type="tel"
                        required
                        value={tel1}
                        onChange={(e) => setTel1(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Telefone 2</label>
                      <input
                        type="tel"
                        value={tel2}
                        onChange={(e) => setTel2(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Seção Endereço */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider mb-3">
                  Endereço
                </h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">CEP</label>
                      <input
                        type="text"
                        value={cep}
                        onChange={(e) => setCep(e.target.value)}
                        placeholder="50000-000"
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Bairro</label>
                      <input
                        type="text"
                        value={bairro}
                        onChange={(e) => setBairro(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-slate-700">Rua</label>
                      <input
                        type="text"
                        value={rua}
                        onChange={(e) => setRua(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Cidade</label>
                      <input
                        type="text"
                        value={cidade}
                        onChange={(e) => setCidade(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Seção Cadastro no site */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider mb-3">
                  Cadastro no site
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Nome do usuário</label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Cadastrar Senha</label>
                      <input
                        type="password"
                        required
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Confirmar senha</label>
                      <input
                        type="password"
                        required
                        value={confirmaSenha}
                        onChange={(e) => setConfirmaSenha(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#1b2a56] hover:bg-[#162347] text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Cadastrar
              </button>
            </form>
          </div>
        )}

        {/* 6. TELA: Cadastro do pastoral */}
        {currentView === "cadastro-pastoral" && (
          <div className="flex flex-col">
            <div className="flex items-center mb-4">
              <button
                type="button"
                onClick={() => setCurrentView("beneficiario")}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1a2d5a] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>voltar</span>
              </button>
            </div>

            <div className="flex justify-center mb-2">
              <Logo size="md" />
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1a2d5a] mb-6">
              Cadastro do pastoral
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showNotification("Cadastro de pastoral realizado com sucesso!", "beneficiario");
              }}
              className="flex flex-col gap-6"
            >
              {/* Seção Dados pessoais */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider mb-3">
                  Dados pessoais
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Nome Completo</label>
                    <input
                      type="text"
                      required
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">CPF</label>
                      <input
                        type="text"
                        required
                        value={cpf}
                        onChange={(e) => setCpf(e.target.value)}
                        placeholder="000.000.000-00"
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Data de nascimento</label>
                      <input
                        type="date"
                        required
                        value={nascimento}
                        onChange={(e) => setNascimento(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Telefone 1</label>
                      <input
                        type="tel"
                        required
                        value={tel1}
                        onChange={(e) => setTel1(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Telefone 2</label>
                      <input
                        type="tel"
                        value={tel2}
                        onChange={(e) => setTel2(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Seção Endereço */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider mb-3">
                  Endereço
                </h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">CEP</label>
                      <input
                        type="text"
                        value={cep}
                        onChange={(e) => setCep(e.target.value)}
                        placeholder="50000-000"
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Bairro</label>
                      <input
                        type="text"
                        value={bairro}
                        onChange={(e) => setBairro(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-slate-700">Rua</label>
                      <input
                        type="text"
                        value={rua}
                        onChange={(e) => setRua(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Cidade</label>
                      <input
                        type="text"
                        value={cidade}
                        onChange={(e) => setCidade(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Seção Cadastro no site + Pastoral */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider mb-3">
                  Cadastro no site
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Nome do usuário</label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Cadastrar Senha</label>
                      <input
                        type="password"
                        required
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Confirmar senha</label>
                      <input
                        type="password"
                        required
                        value={confirmaSenha}
                        onChange={(e) => setConfirmaSenha(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">E-mail (opcional)</label>
                    <input
                      type="email"
                      value={emailOpcional}
                      onChange={(e) => setEmailOpcional(e.target.value)}
                      placeholder="seu.email@exemplo.com"
                      className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Agente pastoral</label>
                    <select
                      value={pastoralAgente}
                      onChange={(e) => setPastoralAgente(e.target.value)}
                      className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="Meu Renascer">Meu Renascer</option>
                      <option value="Ambulatório Santa Luzia">Ambulatório Santa Luzia</option>
                      <option value="Segurança Alimentar">Segurança Alimentar</option>
                      <option value="Evangelização 2000">Evangelização 2000</option>
                      <option value="Pastoral do Sorriso e do Pão">Pastoral do Sorriso e do Pão</option>
                      <option value="COMIPA Casa do Pão">COMIPA Casa do Pão</option>
                      <option value="Pastoral da Pessoa com Deficiência">Pastoral da Pessoa com Deficiência</option>
                      <option value="Pastoral da Pessoa Idosa">Pastoral da Pessoa Idosa</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#1b2a56] hover:bg-[#162347] text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Cadastrar
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
