import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CommandDisplay = () => {
  const [command, setCommand] = useState("Waiting for voice input...");
  const [status, setStatus] = useState("Connected");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Process command and navigate
  // Enhanced processCommand function for CommandDisplay.js
const processCommand = (commandText) => {
  const lowerCommand = commandText.toLowerCase();
  
  // Navigation commands (unchanged)
  if (lowerCommand.includes("navigate home") || lowerCommand.includes("go home") || lowerCommand.includes("go to home")) {
    navigate("/home");
    return true;
  }
  if (lowerCommand.includes("exit chatbot") ) {
    navigate("/tasks");
    return true;
  }
  if (lowerCommand.includes("chatbot") || lowerCommand.includes("chat bot") || lowerCommand.includes("chat")) {
    navigate("/chatbot");  // Ensure this route exists
    return true;
  }
  if (lowerCommand.includes("navigate detection") || lowerCommand.includes("go to detection") || 
      lowerCommand.includes("object detection") || lowerCommand.includes("detect object") || lowerCommand.includes("what i see"))  {
    navigate("/detection");
    return true;
  }
  
  if (lowerCommand.includes("navigate tasks") || lowerCommand.includes("go to tasks") || 
      lowerCommand.includes("show tasks") || lowerCommand.includes("view task")) {
    navigate("/tasks");
    return true;
  }
  
  // Enhanced task creation command
  if (lowerCommand.includes("new task") || lowerCommand.includes("add task") || lowerCommand.includes("create task")) {
    // Check if the command includes task description and deadline
    if (lowerCommand.includes("deadline")) {
      // Extract task description (between "task" and "deadline")
      const taskStartIndex = lowerCommand.indexOf("task") + 5;
      const deadlineIndex = lowerCommand.indexOf("deadline");
      const taskDescription = commandText.substring(taskStartIndex, deadlineIndex).trim();
      
      // Extract deadline (everything after "deadline")
      const deadlineDescription = commandText.substring(deadlineIndex + 8).trim();
      
      // Navigate with task data as URL parameters
      navigate(`/tasks?action=new&description=${encodeURIComponent(taskDescription)}&deadline=${encodeURIComponent(deadlineDescription)}`);
    } else {
      // Basic navigation if no description/deadline format is detected
      navigate("/tasks?action=new");
    }
    return true;
  }
  
  // Other commands (unchanged)
  if (lowerCommand.includes("get tasks") || lowerCommand.includes("list tasks")) {
    navigate("/tasks?action=list");
    return true;
  }
  
  if (lowerCommand.includes("delete task") || lowerCommand.includes("remove task")) {
    navigate("/tasks?action=delete");
    return true;
  }
  
  if (lowerCommand.includes("what do you see") || lowerCommand.includes("what can you see")) {
    navigate("/detection?action=describe");
    return true;
  }
  
  if (lowerCommand.includes("repeat description") || lowerCommand.includes("say again")) {
    navigate("/detection?action=repeat");
    return true;
  }
  
  return false;
};


  useEffect(() => {
    // Function to fetch the latest command
    const fetchLatestCommand = async () => {
      try {
        const response = await fetch('http://localhost:5000/latest_command');
        if (response.ok) {
          const data = await response.json();
          if (data.command && data.command !== command) {
            setCommand(data.command);
            window.LastCommand = data.command;
            // Process the command for navigation
            const wasProcessed = processCommand(data.command);
            if (wasProcessed) {
              console.log(`Navigated based on command: ${data.command}`);
            }
            setStatus("Connected");
            setError(null);
          }
        } else {
          setStatus("Connection Error");
          setError(`Server returned ${response.status}`);
        }
      } catch (error) {
        console.error("Error fetching latest command:", error);
        setStatus("Connection Error");
        setError(error.message);
      }
    };
    
    // Initial fetch
    fetchLatestCommand();
    
    // Set up polling every 1 second
    const intervalId = setInterval(fetchLatestCommand,1000);
    
    // Clean up on unmount
    return () => clearInterval(intervalId);
  }, [command, navigate]);
  
  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      left: 20,
      zIndex: 1000,
      backgroundColor: '#222',
      color: '#fff',
      padding: '10px 20px',
      borderRadius: '12px',
      fontSize: '1rem',
      boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
      display: 'flex',
      flexDirection: 'column',
      gap: '5px'
    }}>
      <div>
        <strong>🔌 Status:</strong> <span style={{ color: status === "Connected" ? "#4CAF50" : "#F44336" }}>{status}</span>
        {error && <div style={{ color: "#F44336", fontSize: "0.8rem" }}>{error}</div>}
      </div>
      <div>
        <strong>🎤 Last Command:</strong> {command}
      </div>
      <div className="command-buttons">
        <button 
          onClick={() => {
            fetch('http://localhost:5000/test_command?text=navigate home');
            navigate('/home');
          }}
          style={{
            backgroundColor: '#4CAF50',
            border: 'none',
            color: 'white',
            padding: '5px 10px',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '5px',
            fontSize: '0.8rem'
          }}
        >
          Home
        </button>
        <button 
          onClick={() => {
            fetch('http://localhost:5000/test_command?text=navigate detection');
            navigate('/detection');
          }}
          style={{
            backgroundColor: '#2196F3',
            border: 'none',
            color: 'white',
            padding: '5px 10px',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '5px',
            fontSize: '0.8rem'
          }}
        >
          Detection
        </button>
        <button 
          onClick={() => {
            fetch('http://localhost:5000/test_command?text=navigate tasks');
            navigate('/tasks');
          }}
          style={{
            backgroundColor: '#FF9800',
            border: 'none',
            color: 'white',
            padding: '5px 10px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.8rem'
          }}
        >
          Tasks
        </button>
      </div>
    </div>
  );
};

export default CommandDisplay;