import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Container, Typography, Button, Stack } from '@mui/material';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import { speakText, stopSpeaking } from '../utils/speakText';

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    stopSpeaking(); // Stop any previous speech

    // Check if this is a navigation from another page
    const hasNavigated = sessionStorage.getItem("navigated");

    if (hasNavigated) {
      speakText("Navigated to Home Page.");
    } else {
      speakText("Welcome to the AI-Powered Accessibility Assistant. This application uses your device's camera to identify objects in real-time. Press the button below to start the detection.");
    }

    // Set session flag so it doesn't repeat on navigation
    sessionStorage.setItem("navigated", "true");

  }, [location.pathname]);

  const handleNavigate = async () => {
    const buttonText = "Start Object Detection button pressed. Redirecting to the detection page.";

    try {
      const audioResponse = await fetch("http://127.0.0.1:5000/speak?text=" + encodeURIComponent(buttonText));
      if (audioResponse.ok) {
        const audioUrl = URL.createObjectURL(await audioResponse.blob());
        const audio = new Audio(audioUrl);
        audio.play();

        audio.onended = () => {
          navigate('/detection');
        };
      } else {
        console.error("Error fetching audio");
        navigate('/detection');
      }
    } catch (error) {
      console.error("Audio request failed", error);
      navigate('/detection');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Stack spacing={4} alignItems="center" textAlign="center">
        <Typography variant="h4" component="h1" gutterBottom>
          AI-powered Accessibility Assistant
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          This application uses your device's camera to identify objects in real-time. Press the button below to start the detection.
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={handleNavigate}
          startIcon={<PlayCircleOutlineIcon />}
          sx={{
            minWidth: '250px',
            minHeight: '60px',
            fontSize: '1.2rem',
            padding: '15px 30px'
          }}
          aria-label="Start Object Detection"
        >
          Start Detection
        </Button>
      </Stack>
    </Container>
  );
};

export default HomePage;
