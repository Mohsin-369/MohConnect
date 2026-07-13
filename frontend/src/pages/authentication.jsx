import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { Alert, Divider, IconButton, InputAdornment, Snackbar, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import Silk from './Silk';

export default function Authentication() {
    const [username, setUsername] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [name, setName] = React.useState("");
    const [error, setError] = React.useState("");
    const [message, setMessage] = React.useState("");
    const [showPassword, setShowPassword] = React.useState(false);
    const [submitting, setSubmitting] = React.useState(false);
    const [formState, setFormState] = React.useState(0);
    const [open, setOpen] = React.useState(false);
    const [errorOpen, setErrorOpen] = React.useState(false);

    const { handleRegister, handleLogin } = React.useContext(AuthContext);
    const { theme } = React.useContext(ThemeContext);
    const navigate = useNavigate();

    const isDark = theme === "dark";

    const muiTheme = React.useMemo(() => {
        return createTheme({
            palette: {
                mode: isDark ? "dark" : "light",
                primary: { main: isDark ? "#FAF9F6" : "#111111" },
                secondary: { main: "#A0A0A5" },
                background: {
                    default: isDark ? "#080809" : "#FAF9F6",
                    paper: isDark ? "#121214" : "#FFFFFF",
                },
                text: {
                    primary: isDark ? "#FAF9F6" : "#111111",
                    secondary: isDark ? "#A0A0A5" : "#5E5D62",
                }
            },
            shape: { borderRadius: 0 },
            typography: {
                fontFamily: "var(--font-body)",
                h5: { fontFamily: "var(--font-display)", fontWeight: 800, textTransform: "uppercase" },
                h3: { fontFamily: "var(--font-display)", fontWeight: 800, textTransform: "uppercase" },
            }
        });
    }, [isDark]);

    let handleAuth = async () => {
        const cleanUsername = username.trim();
        const cleanName = name.trim();

        if (!cleanUsername || !password || (formState === 1 && !cleanName)) {
            setError("Please fill all required fields.");
            setErrorOpen(true);
            return;
        }
        if (password.length < 6) {
            setError("Password should be at least 6 characters.");
            setErrorOpen(true);
            return;
        }

        setSubmitting(true);
        setError("");
        try {
            if (formState === 0) {
                await handleLogin(cleanUsername, password)
            }
            if (formState === 1) {
                const resultMessage = await handleRegister(cleanName, cleanUsername, password);
                setUsername("");
                setMessage(resultMessage);
                setOpen(true);
                setError("")
                setFormState(0)
                setPassword("")
                setName("")
            }
        } catch (err) {
            const errorMessage = err?.response?.data?.message || "Something went wrong. Please try again.";
            setError(errorMessage);
            setErrorOpen(true);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <ThemeProvider theme={muiTheme}>
            <Grid container component="main" sx={{ height: '100vh', bgcolor: 'background.default' }}>
                <CssBaseline />
                

                <Grid
                    item
                    xs={false}
                    sm={4}
                    md={7}
                    sx={{
                        background: isDark
                            ? "linear-gradient(135deg, #121214 0%, #080809 100%)"
                            : "linear-gradient(135deg, #FFFFFF 0%, #F0EFEA 100%)",
                        backgroundImage: isDark
                            ? "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)"
                            : "linear-gradient(rgba(17,17,17,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(17,17,17,0.06) 1px, transparent 1px)",
                        backgroundSize: "40px 40px",
                        borderRight: `2px solid ${isDark ? "rgba(255,255,255,0.12)" : "rgba(17,17,17,0.12)"}`,
                        color: 'text.primary',
                        display: { xs: "none", sm: "flex" },
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                        p: 6,
                        position: "relative"
                    }}
                >
                    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
                        <Silk
                            speed={2.9}
                            scale={0.5}
                            color="#ffffff"
                            rotation={0}
                        />
                    </div>

                    <Box sx={{ alignSelf: "flex-start", zIndex: 1 }}>
                        <Button 
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/")}
                            sx={{
                                color: "text.primary",
                                fontFamily: "var(--font-display)",
                                fontWeight: 700,
                                textTransform: "uppercase"
                            }}
                        >
                            Back to website
                        </Button>
                    </Box>

                    <Box sx={{ maxWidth: 520, zIndex: 1 }}>
                        <Typography variant="overline" sx={{ letterSpacing: "0.25em", color: "var(--accent-neon)", fontWeight: 800, fontFamily: "var(--font-display)" }}>
                            MohConnect // Access Gateway
                        </Typography>
                        <Typography variant="h3" sx={{ fontWeight: 800, lineHeight: 0.95, mt: 1, mb: 2, letterSpacing: "-0.03em" }}>
                            ESTABLISH YOUR HANDSHAKE
                        </Typography>
                        <Typography sx={{ opacity: 0.85, lineHeight: 1.6, fontSize: "1.25rem", fontStyle: "italic", fontWeight: 300, borderLeft: "4px solid var(--accent-neon)", pl: 3, my: 3 }}>
                            "Connection is the energy that exists between people when they feel seen, heard, and valued; when they can give and receive without judgment."
                        </Typography>
                        <Divider sx={{ my: 4, borderColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(17,17,17,0.15)", borderWidth: "1px" }} />
                        <Typography sx={{ opacity: 0.7, fontSize: "0.95rem", fontStyle: "italic" }}>
                            "Technology is best when it brings people together."
                        </Typography>
                    </Box>

                    <Box sx={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 1 }}>
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            MohConnect. © 2026. ALL RIGHTS RESERVED.
                        </Typography>

                    </Box>
                </Grid>


                <Grid item xs={12} sm={8} md={5} component={Paper} elevation={0} square sx={{ bgcolor: 'background.default', display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Box
                        sx={{
                            my: 8,
                            mx: 4,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            width: "100%",
                            maxWidth: 400
                        }}
                    >
                        {/* Mobile Back Button */}
                        <Box sx={{ display: { xs: "block", sm: "none" }, width: "100%", mb: 3 }}>
                            <Button 
                                startIcon={<ArrowBackIcon />}
                                onClick={() => navigate("/")}
                                sx={{
                                    color: "text.primary",
                                    fontFamily: "var(--font-display)",
                                    fontWeight: 700,
                                    textTransform: "uppercase"
                                }}
                            >
                                Back to website
                            </Button>
                        </Box>

                        <Avatar sx={{ m: 1, bgcolor: isDark ? '#FAF9F6' : '#111111', color: isDark ? '#080809' : '#FAF9F6', borderRadius: 0, border: `2px solid ${isDark ? '#FAF9F6' : '#111111'}` }}>
                            <LockOutlinedIcon />
                        </Avatar>

                        <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
                            {formState === 0 ? "AUTHENTICATE" : "REGISTER ENTRY"}
                        </Typography>
                        <Typography sx={{ mb: 3, color: "text.secondary", fontSize: "0.9rem", textAlign: "center" }}>
                            {formState === 0 ? "Sign in to compile history logs." : "Sign up to track joined codes."}
                        </Typography>


                        <Box sx={{ mb: 4, display: "flex", gap: 1, width: "100%" }}>
                            <Button
                                fullWidth
                                variant={formState === 0 ? "contained" : "outlined"}
                                onClick={() => { setFormState(0); setError(""); }}
                                disabled={submitting}
                                sx={{
                                    py: 1.2,
                                    fontWeight: 700,
                                    fontFamily: "var(--font-display)",
                                    border: `2px solid ${isDark ? "#FAF9F6" : "#111111"}`,
                                    bgcolor: formState === 0 ? (isDark ? "#FAF9F6" : "#111111") : "transparent",
                                    color: formState === 0 ? (isDark ? "#080809" : "#FAF9F6") : "text.primary",
                                    "&:hover": {
                                        bgcolor: formState === 0 ? (isDark ? "#FAF9F6" : "#111111") : "rgba(0,0,0,0.05)",
                                        border: `2px solid ${isDark ? "#FAF9F6" : "#111111"}`
                                    }
                                }}
                            >
                                Sign In
                            </Button>
                            <Button
                                fullWidth
                                variant={formState === 1 ? "contained" : "outlined"}
                                onClick={() => { setFormState(1); setError(""); }}
                                disabled={submitting}
                                sx={{
                                    py: 1.2,
                                    fontWeight: 700,
                                    fontFamily: "var(--font-display)",
                                    border: `2px solid ${isDark ? "#FAF9F6" : "#111111"}`,
                                    bgcolor: formState === 1 ? (isDark ? "#FAF9F6" : "#111111") : "transparent",
                                    color: formState === 1 ? (isDark ? "#080809" : "#FAF9F6") : "text.primary",
                                    "&:hover": {
                                        bgcolor: formState === 1 ? (isDark ? "#FAF9F6" : "#111111") : "rgba(0,0,0,0.05)",
                                        border: `2px solid ${isDark ? "#FAF9F6" : "#111111"}`
                                    }
                                }}
                            >
                                Sign Up
                            </Button>
                        </Box>

                        <Box component="form" noValidate sx={{ width: "100%" }}>
                            {formState === 1 ? <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="name"
                                label="Full Name"
                                name="name"
                                value={name}
                                autoFocus={formState === 1}
                                onChange={(e) => setName(e.target.value)}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "0px",
                                        "& fieldset": { borderWidth: "2px", borderColor: "var(--border-color)" },
                                        "&:hover fieldset": { borderColor: "var(--border-color)" },
                                        "&.Mui-focused fieldset": { borderColor: "var(--accent-neon)" }
                                    }
                                }}
                            /> : <></>}

                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="username"
                                label="Username"
                                name="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                autoFocus={formState === 0}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "0px",
                                        "& fieldset": { borderWidth: "2px", borderColor: "var(--border-color)" },
                                        "&:hover fieldset": { borderColor: "var(--border-color)" },
                                        "&.Mui-focused fieldset": { borderColor: "var(--accent-neon)" }
                                    }
                                }}
                            />
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label="Password"
                                value={password}
                                type={showPassword ? "text" : "password"}
                                onChange={(e) => setPassword(e.target.value)}
                                id="password"
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "0px",
                                        "& fieldset": { borderWidth: "2px", borderColor: "var(--border-color)" },
                                        "&:hover fieldset": { borderColor: "var(--border-color)" },
                                        "&.Mui-focused fieldset": { borderColor: "var(--accent-neon)" }
                                    }
                                }}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                aria-label="toggle password visibility"
                                                onClick={() => setShowPassword((v) => !v)}
                                                edge="end"
                                            >
                                                {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <Button
                                type="button"
                                fullWidth
                                variant="contained"
                                sx={{
                                    mt: 4,
                                    py: 1.5,
                                    fontWeight: 800,
                                    fontSize: "1rem",
                                    fontFamily: "var(--font-display)",
                                    borderRadius: 0,
                                    bgcolor: isDark ? "#FAF9F6" : "#111111",
                                    color: isDark ? "#080809" : "#FAF9F6",
                                    border: `2px solid ${isDark ? "#FAF9F6" : "#111111"}`,
                                    "&:hover": {
                                        bgcolor: isDark ? "#080809" : "#FAF9F6",
                                        color: isDark ? "#FAF9F6" : "#111111"
                                    }
                                }}
                                onClick={handleAuth}
                                disabled={submitting}
                            >
                                {submitting ? "VERIFYING HANDSHAKE..." : (formState === 0 ? "COMPILE SIGN-IN" : "INITIALIZE SIGN-UP")}
                            </Button>
                        </Box>
                    </Box>
                </Grid>
            </Grid>

            <Snackbar
                open={open}
                autoHideDuration={4000}
                message={message}
                onClose={() => setOpen(false)}
            />

            <Snackbar
                open={errorOpen && Boolean(error)}
                autoHideDuration={5000}
                onClose={() => setErrorOpen(false)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert onClose={() => setErrorOpen(false)} severity="error" variant="filled" sx={{ width: '100%', borderRadius: 0 }}>
                    {error}
                </Alert>
            </Snackbar>
        </ThemeProvider>
    );
}