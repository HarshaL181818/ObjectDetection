import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Container,
    Stack,
    Paper,
    Button,
    List,
    ListItem,
    ListItemText,
    IconButton,
    TextField
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useNavigate, useLocation } from 'react-router-dom';
import { speakText, stopSpeaking, startVoiceRecognition } from '../utils/speakText';

const TasksPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [tasks, setTasks] = useState([]);
    const [newTask, setNewTask] = useState("");
    const [dueDate, setDueDate] = useState("");
    const recognitionRef = React.useRef(null);

    useEffect(() => {
        stopSpeaking();
        setTimeout(() => speakText("Navigated to Tasks"), 500);
        
        const savedTasks = JSON.parse(localStorage.getItem("tasks")) || [];
        setTasks(savedTasks);
        
        // Process URL parameters for automatic task creation
        const queryParams = new URLSearchParams(location.search);
        const action = queryParams.get('action');
        
        if (action === 'create-new') {
            const description = queryParams.get('description');
            const deadline = queryParams.get('deadline');
            
            if (description) {
                // Automatically add the task from URL parameters
                const task = {
                    id: Date.now(),
                    title: description,
                    due: deadline || "No due date",
                    completed: false
                };
                
                setTasks(prevTasks => [...prevTasks, task]);
                localStorage.setItem("tasks", JSON.stringify([...savedTasks, task]));
                speakText(`Task added: ${description}`);
                
                // Clear the URL parameters after adding the task
                navigate('/tasks', { replace: true });
            }
        }
    }, [location, navigate]);

    useEffect(() => {
        if (tasks.length > 0) {
            localStorage.setItem("tasks", JSON.stringify(tasks));
        }
    }, [tasks]);

    useEffect(() => {
        recognitionRef.current = startVoiceRecognition(handleVoiceCommand);
        return () => recognitionRef.current?.stop();
    }, []);

    const handleGoBack = () => {
        speakText("Back to Home button pressed.");
        navigate('/home');
    };

    const markTaskComplete = (taskId) => {
        setTasks(tasks.map(task =>
            task.id === taskId ? { ...task, completed: true } : task
        ));
        speakText("Task marked as completed.");
    };

    const addTask = (taskTitle, taskDueDate) => {
        if (!taskTitle.trim()) return;
        const task = {
            id: Date.now(),
            title: taskTitle,
            due: taskDueDate || "No due date",
            completed: false
        };
        setTasks(prevTasks => [...prevTasks, task]);
        speakText("Task added successfully.");
        setNewTask("");
        setDueDate("");
    };

    const handleVoiceCommand = (command) => {
        if (command.includes("add task")) {
            const parts = command.split("due");
            const taskTitle = parts[0].replace("add task", "").trim();
            const taskDueDate = parts[1] ? parts[1].trim() : "No due date";
            addTask(taskTitle, taskDueDate);
        } else if (command.includes("complete task")) {
            const taskTitle = command.replace("complete task", "").trim();
            const taskToComplete = tasks.find(task => task.title.toLowerCase() === taskTitle.toLowerCase());
            if (taskToComplete) {
                markTaskComplete(taskToComplete.id);
            }
        }
    };

    return (
        <Container maxWidth="md" sx={{ pt: 8, pb: 4 }}>
            <Box sx={{ position: 'absolute', top: 16, left: 16 }}>
                <Button variant="outlined" color="primary" size="large" onClick={handleGoBack} startIcon={<ArrowBackIcon />}>Back</Button>
            </Box>

            <Stack spacing={4} alignItems="center">
                <Typography variant="h4">Tasks</Typography>

                <Paper elevation={3} sx={{ p: 3, width: '100%', textAlign: 'center' }}>
                    <Typography variant="h6">Your Tasks</Typography>
                    <List>
                        {tasks.map((task) => (
                            <ListItem 
                                key={task.id} 
                                sx={{ 
                                    bgcolor: task.completed ? 'lightgreen' : 'white', 
                                    borderRadius: '8px', 
                                    mb: 1 
                                }}
                            >
                                <ListItemText 
                                    primary={task.title} 
                                    secondary={`Due: ${task.due}`} 
                                    primaryTypographyProps={{ sx: { color: 'black' } }} 
                                    secondaryTypographyProps={{ sx: { color: 'black' } }} 
                                />
                                {!task.completed && (
                                    <IconButton color="success" onClick={() => markTaskComplete(task.id)}>
                                        <CheckCircleIcon />
                                    </IconButton>
                                )}
                            </ListItem>
                        ))}
                    </List>
                </Paper>

                <Paper elevation={3} sx={{ p: 3, width: '100%', textAlign: 'center' }}>
                    <Typography variant="h6">Add a New Task</Typography>
                    <TextField 
                        label="Task Description" 
                        fullWidth 
                        variant="outlined" 
                        value={newTask} 
                        onChange={(e) => setNewTask(e.target.value)} 
                        sx={{ mb: 2 }}
                    />
                    <TextField 
                        label="Due Date (optional)" 
                        type="date" 
                        fullWidth 
                        variant="outlined" 
                        value={dueDate} 
                        onChange={(e) => setDueDate(e.target.value)} 
                        sx={{ mb: 2 }}
                        InputLabelProps={{ shrink: true }}
                    />
                    <Button variant="contained" color="primary" onClick={() => addTask(newTask, dueDate)}>
                        Add Task
                    </Button>
                </Paper>
            </Stack>
        </Container>
    );
};

export default TasksPage;