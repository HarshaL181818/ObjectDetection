import React from 'react';
import { AppBar, Toolbar, IconButton, Typography, Box, Tooltip } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ListIcon from '@mui/icons-material/List';
import { useNavigate } from 'react-router-dom';
// import logo from '../assets/logo.png'; // Ensure you have a logo image

const Navbar = () => {
    const navigate = useNavigate();

    return (
        <AppBar position="static" sx={{ backgroundColor: '#121212', padding: '8px 0' }}>
            <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {/* Logo and App Name */}
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => navigate('/home')}>
                    {/* <img src={logo} alt="App Logo" style={{ height: 40, marginRight: 10 }} /> */}
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'white' }}>AI Vision</Typography>
                </Box>

                {/* Navigation Buttons */}
                <Box>
                    <Tooltip title="Home">
                        <IconButton color="inherit" onClick={() => navigate('/home')}>
                            <HomeIcon sx={{ fontSize: 28 }} />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Object Detection">
                        <IconButton color="inherit" onClick={() => navigate('/detection')}>
                            <VisibilityIcon sx={{ fontSize: 28 }} />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Tasks">
                        <IconButton color="inherit" onClick={() => navigate('/tasks')}>
                            <ListIcon sx={{ fontSize: 28 }} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;
