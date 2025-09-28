import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const VoiceCommandListener = () => {
  const recognitionRef = useRef(null);
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [detectedText, setDetectedText] = useState('');

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    const startListening = () => {
      try {
        recognition.start();
      } catch (err) {
        console.warn("Already listening...");
      }
    };

    recognition.onstart = () => {
      setIsListening(true);
      console.log("🎙️ Started listening");
    };

    let isRestarting = false;

recognition.onend = () => {
  setIsListening(false);
  console.log("🛑 Listening ended");

  if (!isRestarting) {
    isRestarting = true;
    setTimeout(() => {
      recognition.start();
      isRestarting = false;
    }, 500); // delay prevents stack overflow / flood loop
  }
};

    recognition.onerror = (e) => {
      console.error("❌ Speech recognition error:", e.error);
      // Optionally handle network or permission errors
    };

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript.toLowerCase().trim();
      console.log("🗣️ Heard:", command);
      setDetectedText(command);

      // === COMMAND HANDLING ===
      if (command.includes("navigate to home")) {
        navigate("/home");
      } else if (command.includes("navigate to detection")) {
        navigate("/detection");
      } else if (command.includes("navigate to tasks")) {
        navigate("/tasks");
      } else if (command.match(/add task (.+?) due (.+)/)) {
        const [, taskName, dueDate] = command.match(/add task (.+?) due (.+)/);
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.push({ title: taskName, due: dueDate, completed: false });
        localStorage.setItem('tasks', JSON.stringify(tasks));
        alert(`Task "${taskName}" added with due date ${dueDate}.`);
      } else if (command.match(/delete task (.+)/)) {
        const [, taskTitle] = command.match(/delete task (.+)/);
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        const updatedTasks = tasks.filter(task => task.title.toLowerCase() !== taskTitle.toLowerCase());
        localStorage.setItem('tasks', JSON.stringify(updatedTasks));
        alert(`Task "${taskTitle}" deleted.`);
      } else if (command.match(/complete task (.+)/)) {
        const [, taskTitle] = command.match(/complete task (.+)/);
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        const updatedTasks = tasks.map(task =>
          task.title.toLowerCase() === taskTitle.toLowerCase()
            ? { ...task, completed: true }
            : task
        );
        localStorage.setItem('tasks', JSON.stringify(updatedTasks));
        alert(`Task "${taskTitle}" marked as completed.`);
      } else if (command.includes("what are my tasks for today")) {
        const today = new Date().toISOString().split('T')[0];
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        const todaysTasks = tasks.filter(task => task.due === today);
        alert(`Tasks for today: ${todaysTasks.map(t => t.title).join(', ') || 'None'}`);
      } else if (command.match(/what are my tasks for (.+)/)) {
        const [, date] = command.match(/what are my tasks for (.+)/);
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        const filteredTasks = tasks.filter(task => task.due === date);
        alert(`Tasks for ${date}: ${filteredTasks.map(t => t.title).join(', ') || 'None'}`);
      } else if (command.includes("hello")) {
        alert("Hello! How can I help you?");
      }
    };

    recognitionRef.current = recognition;
    startListening();

    return () => {
      recognition.stop();
    };
  }, [navigate]);

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      right: 20,
      background: 'black',
      color: 'white',
      padding: '15px 20px',
      borderRadius: '10px',
      zIndex: 9999,
      maxWidth: '300px',
      fontFamily: 'monospace'
    }}>
      <div>🎙️ Status: {isListening ? 'Listening...' : 'Stopped'}</div>
      {detectedText && (
        <div style={{ marginTop: 8, fontStyle: 'italic', fontSize: '0.9em', color: '#ccc' }}>
          You said: “{detectedText}”
        </div>
      )}
    </div>
  );
};

export default VoiceCommandListener;
