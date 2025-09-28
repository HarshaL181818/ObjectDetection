import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { highContrastTheme } from './theme'; // Make sure this path is correct
import HomePage from './pages/HomePage'; // Update paths as needed
import ObjectDetectionPage from './pages/ObjectDetection'; // Update paths as needed
import TasksPage from './pages/TasksPage'; // Updated to match your component name
import Navbar from './components/Navbar';
import CommandDisplay from './components/CommandDisplay';

function App() {
  return (
    <ThemeProvider theme={highContrastTheme}>
      <CssBaseline />
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate replace to="/home" />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/detection" element={<ObjectDetectionPage />} />
        <Route path="/tasks" element={<TasksPage />} /> {/* Updated to match the component name */}
        <Route path="*" element={
          <div style={{ padding: '50px', textAlign: 'center' }}>
            <h1>404 - Page Not Found</h1>
            <p>The requested page does not exist.</p>
          </div>
        } />
      </Routes>
      <CommandDisplay />
    </ThemeProvider>
  );
}

export default App;