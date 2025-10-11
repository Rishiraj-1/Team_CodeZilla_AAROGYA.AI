import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Send, 
  Upload, 
  User, 
  Bot, 
  Zap, 
  Star, 
  FileText, 
  Cpu, 
  Command, 
  Cross,
  Stethoscope,
  Brain,
  MessageSquare,
  Trash2,
  Download
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';

const modelOptions = [
  { id: "medllama2", name: "Medical Expert" },
  { id: "llama3.2", name: "LLaMA 3.2" },
  { id: "deepseek-r1:8b", name: "DeepSeek R1:8B" },
  { id: "deepseek-r1:1.5b", name: "DeepSeek R1:1.5B" },
];

const MarkdownRenderer = ({ content }: { content: string }) => (
  <ReactMarkdown
    className="prose prose-slate max-w-none"
    remarkPlugins={[remarkGfm]}
    components={{
      code({ node, inline, className, children, ...props }: { node: any; inline?: boolean; className?: string; children: React.ReactNode }) {
        const match = /language-(\w+)/.exec(className || "");
        return !inline && match ? (
          <SyntaxHighlighter
            style={oneLight}
            language={match[1]}
            PreTag="div"
            className="rounded-lg bg-gray-50"
            {...props}
          >
            {String(children).replace(/\n$/, "")}
          </SyntaxHighlighter>
        ) : (
          <code className={`bg-primary/10 rounded px-1 ${className}`} {...props}>
            {children}
          </code>
        );
      },
    }}
  >
    {content}
  </ReactMarkdown>
);

function extractValidInformation(text: string) {
  const endOfTextIndex = text.indexOf('<|end_of_text|>');
  
  if (endOfTextIndex !== -1) {
    const validInformation = text.slice(0, endOfTextIndex).trim();
    const cleanedText = validInformation.replace(/https?:\/\/[^\s]+/g, '').trim();
    return cleanedText;
  }
  
  return text.trim();
}

function extractMessage(response: string) {
  console.log("Raw Response:", response);
  const responseStr = typeof response === "string" ? response : JSON.stringify(response);
  console.log("Formatted Response String:", responseStr);
  const cleanResponse = responseStr.replace(/<think>.*?<\/think>/g, "").trim();
  console.log("Cleaned Response:", cleanResponse);
  return cleanResponse;
}

const RAG = () => {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState(modelOptions[0].id);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      console.log("PDF file selected:", selectedFile.name);
    } else {
      alert("Please upload a valid PDF file.");
    }
  };

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result?.split(",")[1] || "");
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const startChat = async (question: string) => {
    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");

    try {
      const pdfBase64 = file ? await convertFileToBase64(file) : null;

      const response = await fetch("http://localhost:8000/rag/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          model_selected: model,
          pdf_base64: pdfBase64,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      const { text } = result;

      setMessages((prev) => [...prev, { role: "ai", content: extractValidInformation(extractMessage(text)) }]);
    } catch (error) {
      console.error("Error in chat:", error);
      setMessages((prev) => [
        ...prev,
        { role: "error", content: "An error occurred while processing your request." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim()) {
      startChat(input);
    }
  };

  const clearChat = () => {
    setMessages([]);
    fetch("http://localhost:8000/rag/chat-history", { method: "DELETE" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8 flex gap-6 h-screen">
        {/* Sidebar */}
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-1/4 space-y-6"
        >
          <Card className="glass-card border-primary/20">
            <CardHeader>
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-3"
              >
                <div className="p-3 bg-gradient-to-br from-primary to-secondary rounded-2xl">
                  <Stethoscope className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                    AAROGYA.AI
                  </h1>
                  <p className="text-muted-foreground text-sm">Medical AI Assistant</p>
                </div>
              </motion.div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-primary">Select AI Model</label>
                <div className="relative">
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full bg-primary/5 rounded-xl border border-primary/20 p-4 pl-12 focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                  >
                    {modelOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                  <Command className="absolute left-4 top-1/2 transform -translate-y-1/2 text-primary" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-primary">Upload Medical Document</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept=".pdf"
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleFileButtonClick}
                  className="w-full bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20 p-4 flex items-center justify-center gap-3 hover:from-primary/20 hover:to-secondary/20 transition-all"
                >
                  <Upload className="w-5 h-5 text-primary" />
                  <span className="text-primary">{file ? file.name : "Choose PDF"}</span>
                </motion.button>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={clearChat}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Chat
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/20">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Zap className="w-6 h-6 text-accent" />
                <h2 className="text-xl font-semibold text-foreground">Features</h2>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-accent" />
                  Medical AI Models
                </li>
                <li className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Document Analysis
                </li>
                <li className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-secondary" />
                  Real-time Processing
                </li>
                <li className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-accent" />
                  Medical Knowledge
                </li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Chat Area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 glass-card border-primary/20 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-primary/10">
            <div className="flex items-center gap-3">
              <Link to="/">
                <Button variant="outline" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Home
                </Button>
              </Link>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Medical AI Assistant</h2>
                <p className="text-muted-foreground">Ask questions about your health and medical documents</p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              <MessageSquare className="w-4 h-4 mr-2" />
              {messages.length} messages
            </Badge>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence>
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex items-start gap-3 max-w-[80%] ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-primary/20 to-secondary/20 border-primary/30"
                        : "bg-muted/50 border-border"
                    } rounded-2xl p-4 border`}
                  >
                    <div className={`p-2 rounded-full ${
                      message.role === "user" ? "bg-primary/20" : "bg-secondary/20"
                    }`}>
                      {message.role === "user" ? (
                        <User className="w-5 h-5 text-primary" />
                      ) : (
                        <Bot className="w-5 h-5 text-secondary" />
                      )}
                    </div>
                    <div className="flex-1 prose prose-slate">
                      <MarkdownRenderer content={message.content} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-center"
              >
                <div className="flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                </div>
              </motion.div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Form */}
          <motion.form
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onSubmit={handleSubmit}
            className="border-t border-primary/10 p-4 bg-primary/5"
          >
            <div className="flex gap-4">
              <Input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your health, symptoms, or medical documents..."
                className="flex-1 bg-background/90 rounded-xl border-primary/20 focus:ring-2 focus:ring-primary"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-primary to-secondary rounded-xl px-6 flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 text-white"
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      </div>
    </div>
  );
};

export default RAG;
