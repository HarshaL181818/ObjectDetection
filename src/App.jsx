import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { highContrastTheme } from './theme'; // Make sure this path is correct
import HomePage from './components/HomePage'; // Update paths as needed
import ObjectDetectionPage from './components/ObjectDetection'; // Update paths as needed
import TasksPage from './components/TaskPage'; // Updated to match your component name
import Navbar from './components/Navbar';
import GeminiChatbot from './components/GeminiChatbot';

import CommandDisplay from './components/CommandDisplay'; // This is your polling component

function App() {
  return (
    <ThemeProvider theme={highContrastTheme}>
      <CssBaseline />
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate replace to="/home" />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/detection" element={<ObjectDetectionPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/chatbot" element={<GeminiChatbot />} />
        <Route path="*" element={
          <div style={{ padding: '50px', textAlign: 'center' }}>
            <h1>404 - Page Not Found</h1>
            <p>The requested page does not exist.</p>
          </div>
        } />
      </Routes>
      <CommandDisplay /> {/* This will poll the backend for commands */}
    </ThemeProvider>
  );
}

export default App;