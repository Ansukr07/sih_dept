"use client";

import type React from "react";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, Bot, User, MessageCircle } from "lucide-react";
import { Header } from "@/components/header";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export default function MannSaathiPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Namaste! I'm MannSaathi, your AI companion for mental wellness. I'm here to listen, support, and guide you through your mental health journey. How are you feeling today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    setIsLoading(true); // 🔹 show "typing..." immediately

    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: inputValue }),
      });

      const data = await res.json();

      if (data.response) {
        const botResponse: Message = {
          id: messages.length + 2,
          text: data.response,
          sender: "bot",
          timestamp: new Date(),
        };

        // Add bot message after API resolves
        setMessages((prev) => [...prev, botResponse]);
      } else {
        throw new Error(data.error || "No response from AI");
      }
    } catch (err: any) {
      console.error("Chat error:", err);
      const errorMessage: Message = {
        id: messages.length + 2,
        text: "⚠️ Error connecting to AI. Please try again.",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false); // 🔹 hide "typing..." after AI responds
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="container mx-auto px-4 py-8 ">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <div className="mb-6 flex flex-col items-center justify-center gap-3">
            <h1 className="text-6xl font-bold text-black">MannSaathi</h1>
            <h4 className="text-3xl font-semibold text-foreground">
              Your AI Companion
            </h4>
          </div>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your AI companion for mental wellness. Available 24/7 to listen,
            support, and guide you through your mental health journey.
          </p>
        </div>

        {/* Chat Interface */}
        <div className="max-w-4xl mx-auto h-[600px]">
          <Card className="flex flex-col h-full hover:shadow-none  ">
            <CardHeader className="pb-4 ">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl">
                    Chat with MannSaathi
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Your personal AI mental health companion
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col flex-1 p-0 bg-[#d0e1d6]">
              {/* Messages Area */}
              <div className="flex-1 overflow-auto px-6 py-4 bg-[#d0e1d6]">
                <div className="space-y-6">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.sender === "user"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      {message.sender === "bot" && (
                        <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Bot className="h-5 w-5 text-primary" />
                        </div>
                      )}
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                          message.sender === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        <p className="text-sm leading-relaxed">
                          {message.text}
                        </p>
                        <p className="text-xs opacity-70 mt-2">
                          {message.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      {message.sender === "user" && (
                        <div className="flex-shrink-0 w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-secondary" />
                        </div>
                      )}
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex gap-3 justify-start">
                      <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Bot className="h-5 w-5 text-primary" />
                      </div>
                      <div className="max-w-[70%] rounded-2xl px-4 py-3 bg-muted text-foreground">
                        <p className="text-sm leading-relaxed">
                          MannSaathi is typing...
                        </p>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Input Area */}
              <div className="border-t p-6 bg-[#d0e1d6] flex-shrink-0">
                <div className="flex gap-3">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Share what's on your mind..."
                    className="flex-1 text-base py-3"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputValue.trim() || isLoading}
                    className="px-6"
                    size="lg"
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <p className="text-xs text-muted-foreground">
                    Press Enter to send • MannSaathi is here to support you
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MessageCircle className="h-3 w-3" />
                    <span>Confidential & Secure</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
