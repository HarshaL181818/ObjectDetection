import React, { useState, useEffect, useRef } from "react";
import "./geminichatbot.css";

const GeminiChatbot = () => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [lastCommand, setLastCommand] = useState(""); // Track LastCommand state
  const messagesEndRef = useRef(null);

  // Poll for LastCommand every second
  useEffect(() => {
    const interval = setInterval(() => {
      const newCommand = window.LastCommand; // Get LastCommand from global scope
      if (newCommand && newCommand !== lastCommand) {
        window.LastCommand = newCommand;
        setLastCommand(newCommand);
        handleSend(newCommand);
      }
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [lastCommand]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    speechSynthesis.speak(utterance);
  };

  const handleSend = async (text) => {
    if (!text.trim()) return;

    setMessages((prev) => [...prev, { text, sender: "user", time: new Date().toLocaleTimeString() }]);
    setIsTyping(true);

    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=AIzaSyBrUi3dkgL8_h_SAZZso9lKcWKFOu-UNr8",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: `Respond concisely: ${text}` }] }], // ✅ Fixed syntax
            generationConfig: { temperature: 0.5, maxOutputTokens: 100 },
          }),
        }
      );

      if (!response.ok) throw new Error("Error: " + response.status);

      const data = await response.json();
      let botReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "I'm here to assist you.";

      setMessages((prev) => [...prev, { text: botReply, sender: "bot", time: new Date().toLocaleTimeString() }]);
      speak(botReply);
    } catch (error) {
      console.error("Error:", error);
      setMessages((prev) => [...prev, { text: "Error processing request.", sender: "bot", time: new Date().toLocaleTimeString() }]);
      speak("Error processing request.");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="chatbot-modal">
      <div className="chatbot-header">
        <span>Gemini Chatbot</span>
      </div>
      <div className="chatbot-body">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>  {/* ✅ Fixed className syntax */}
            <span className="message-text">{msg.text}</span>
            <span className="message-time">{msg.time}</span>
          </div>
        ))}
        {isTyping && <div className="typing-indicator">Bot is typing...</div>}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default GeminiChatbot;
