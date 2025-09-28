    import React, { useEffect, useRef, useState, useCallback } from 'react';
    import { useNavigate } from 'react-router-dom';
    import {
        Box,
        Typography,
        CircularProgress,
        Container,
        Stack,
        Paper,
        Button
    } from '@mui/material';
    import ArrowBackIcon from '@mui/icons-material/ArrowBack';
    import { speakText, stopSpeaking } from '../utils/speakText'; // Ensure this file exists

    const ObjectDetectionPage = () => {
        const videoRef = useRef(null);
        const canvasRef = useRef(null);
        const [isProcessing, setIsProcessing] = useState(false);
        const [imageCount, setImageCount] = useState(0);
        const [backendMessage, setBackendMessage] = useState('Initializing system...');
        const navigate = useNavigate();

        useEffect(() => {
            const timer = setTimeout(() => {
                speakText("Navigated to Object Detection");
            }, 500); // Small delay to ensure speech starts correctly

            return () => {
                clearTimeout(timer);
                stopSpeaking();
            };
        }, []); // Proper effect closure

        const handleGoBack = () => {
            speakText("Back to Home button pressed.");
            navigate('/home');
        };

        useEffect(() => {
            const startWebcam = async () => {
                stopSpeaking();
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                    }
                    setBackendMessage("Webcam started. Point camera at objects.");
                } catch (err) {
                    console.error('Error accessing webcam:', err);
                    const errorMsg = err.name === "NotAllowedError"
                        ? "Webcam access denied. Please grant permission."
                        : "Error starting webcam.";
                    setBackendMessage(errorMsg);
                    speakText(errorMsg);
                }
            };

            startWebcam();
            return () => {
                stopSpeaking();
                if (videoRef.current?.srcObject) {
                    videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
                }
            };
        }, []);

        const sendFrameToBackend = useCallback(async (imageData) => {
            const previousMessage = backendMessage  ;
            try {
                const base64Data = imageData.split(',')[1];
                if (!base64Data) throw new Error("Invalid image data format");
        
                const response = await fetch('http://127.0.0.1:5001/upload', { // Updated to port 5001
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image: base64Data }),
                });
        
                if (!response.ok) throw new Error(`Backend error: ${response.status} ${response.statusText}`);
        
                const data = await response.json();
                setImageCount((currentCount) => data.count !== undefined ? data.count : currentCount);
                const newMessage = data.message || 'Received response from server.';
                setBackendMessage(newMessage);
        
                if (newMessage && newMessage !== previousMessage && !newMessage.toLowerCase().includes('waiting')) {
                    speakText(newMessage);
                }
            } catch (error) {
                console.error('Error sending image:', error);
                const errorText = `Error communicating with server: ${error.message}`;
                setBackendMessage(errorText);
                if (errorText !== previousMessage) speakText(errorText);
            }
        }, [backendMessage]);
        

        const processFrame = useCallback(async () => {
            if (isProcessing || !videoRef.current || !canvasRef.current) return;
            if (videoRef.current.readyState < videoRef.current.HAVE_METADATA || videoRef.current.videoWidth === 0) return;

            setIsProcessing(true);
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);

            const frame = canvas.toDataURL('image/jpeg', 0.8);
            await sendFrameToBackend(frame);
            setIsProcessing(false);
        }, [isProcessing, sendFrameToBackend]);

        const intervalRef = useRef(null); // Move useRef to the top level

        useEffect(() => {
            const startProcessingInterval = () => {
                if (!intervalRef.current && videoRef.current?.readyState >= videoRef.current.HAVE_METADATA) {
                    intervalRef.current = setInterval(processFrame, 5000);
                }
            };
        
            if (videoRef.current) {
                videoRef.current.addEventListener('canplay', startProcessingInterval);
            }
            startProcessingInterval();
        
            return () => {
                if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                    intervalRef.current = null;
                }
            };
        }, [processFrame]);
        

        return (
            <Container maxWidth="md" sx={{ pt: 8, pb: 4 }}>
                <Box sx={{ position: 'absolute', top: 16, left: 16 }}>
                    <Button variant="outlined" color="primary" size="large" onClick={handleGoBack} startIcon={<ArrowBackIcon />}>Back</Button>
                </Box>

                <Stack spacing={4} alignItems="center">
                    <Paper elevation={3} sx={{ p: 3, width: '100%', textAlign: 'center', minHeight: '80px' }}>
                        <Typography variant="h6">Frames Processed: {imageCount}</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{backendMessage}</Typography>
                    </Paper>

                    <Box sx={{ position: 'relative', width: '100%', maxWidth: '800px', border: 2, borderColor: 'primary.main', borderRadius: '12px', bgcolor: '#000' }}>
                        <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', borderRadius: '10px' }}></video>
                        <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}></canvas>
                        {isProcessing && (
                            <Box sx={{ position: 'absolute', top: 12, right: 12, bgcolor: 'rgba(0, 0, 0, 0.7)', borderRadius: '50%', p: 1 }}>
                                <CircularProgress size={32} />
                            </Box>
                        )}
                    </Box>
                </Stack>
            </Container>
        );
    };

    export default ObjectDetectionPage;
