import React, { useContext, useState } from 'react'
import withAuth from '../utils/withAuth'
import { useNavigate } from 'react-router-dom'
import "../App.css";
import { IconButton, TextField } from '@mui/material';
import RestoreIcon from '@mui/icons-material/Restore';
import { AuthContext } from '../contexts/AuthContext';
import LogoutIcon from '@mui/icons-material/Logout';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Ferrofluid from './Ferrofluid';

function MeetingRoomVisual() {
    return (
        <svg viewBox="0 0 400 400" className="radar-svg" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <filter id="glow-room" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <linearGradient id="avatarGradHome" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--accent-neon)" />
                    <stop offset="100%" stopColor="#00E5FF" />
                </linearGradient>
            </defs>

            <rect x="10" y="10" width="380" height="380" fill="#ffffff" stroke="var(--border-color)" strokeWidth="2.5" rx="12" />

            <rect x="25" y="45" width="350" height="230" fill="#ffffff" stroke="var(--border-soft)" strokeWidth="1.5" rx="6" />

            <g transform="translate(200, 160)">
                <circle cx="0" cy="-15" r="45" fill="none" stroke="var(--accent-neon)" strokeWidth="1.5" strokeDasharray="4,4" opacity="0.6">
                    <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="20s" repeatCount="indefinite" />
                </circle>
                <circle cx="0" cy="-15" r="28" fill="url(#avatarGradHome)" filter="url(#glow-room)" />
                <circle cx="0" cy="-15" r="28" fill="url(#avatarGradHome)" />
                <path d="M -45,35 C -45,10 -25,12 0,12 C 25,12 45,10 45,35 Z" fill="url(#avatarGradHome)" />
            </g>

            <circle cx="200" cy="28" r="4" fill="#FF3B30" />
            <circle cx="200" cy="28" r="7" fill="none" stroke="#FF3B30" strokeWidth="1" opacity="0.5">
                <animate attributeName="r" values="4;10;4" dur="2s" repeatCount="indefinite" />
            </circle>

            <rect x="35" y="55" width="130" height="20" fill="rgba(0,0,0,0.7)" rx="4" />
            <text x="45" y="68" fontFamily="monospace" fontSize="8" fontWeight="bold" fill="#FAF9F6">LOBBY_PREVIEW // SECURE</text>

            <g stroke="var(--accent-neon)" strokeWidth="1.5" opacity="0.8" fill="none">
                <path d="M 35 110 L 35 65 L 80 65" />
                <path d="M 365 110 L 365 65 L 320 65" />
                <path d="M 35 210 L 35 255 L 80 255" />
                <path d="M 365 210 L 365 255 L 320 255" />
            </g>

            <g transform="translate(110, 290)">
                <rect x="0" y="0" width="180" height="35" fill="rgba(0, 0, 0, 0.8)" stroke="var(--border-color)" strokeWidth="1.5" rx="17.5" />

                <g transform="translate(35, 17.5)">
                    <circle r="12" fill="rgba(255,255,255,0.1)" />
                    <path d="M -3,-4 L 3,-4 M 0,-6 L 0,2 M -2,2 L 2,2" stroke="#FAF9F6" strokeWidth="1.5" />
                </g>
                <g transform="translate(90, 17.5)">
                    <circle r="12" fill="var(--accent-neon)" filter="url(#glow-room)" />
                    <circle r="12" fill="var(--accent-neon)" />
                    <path d="M -4,-3 L 2,-3 L 2,3 L -4,3 Z M 2,-1 L 5,-3 L 5,3 L 2,1" fill="none" stroke="var(--bg-primary)" strokeWidth="1.5" strokeLinejoin="round" />
                </g>
                <g transform="translate(145, 17.5)">
                    <circle r="12" fill="rgba(255,255,255,0.1)" />
                    <path d="M -4,0 L 4,0 M 0,-4 L 0,4" stroke="#FAF9F6" strokeWidth="1.5" />
                </g>
            </g>

            <text x="200" y="360" fontFamily="monospace" fontSize="9" fill="var(--text-secondary)" textAnchor="middle" letterSpacing="0.05em">
                READY TO CONNECT // VERIFIED BY DTLS-SRTP
            </text>
        </svg>
    );
}

function HomeComponent() {
    let navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");
    const { addToUserHistory } = useContext(AuthContext);

    let handleJoinVideoCall = async () => {
        if (!meetingCode.trim()) return;
        await addToUserHistory(meetingCode.trim());
        navigate(`/${meetingCode.trim()}`);
    }

    return (
        <div className="pageEarthWrap">
            <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
                <Ferrofluid
                    colors={["#ffffff", "#ffffff", "#ffffff"]}
                    speed={0.5}
                    scale={1.6}
                    turbulence={1}
                    fluidity={0.1}
                    rimWidth={0.2}
                    sharpness={2.5}
                    shimmer={1.5}
                    glow={2}
                    flowDirection="down"
                    opacity={1}
                    mouseInteraction
                    mouseStrength={1}
                    mouseRadius={0.35}
                />
            </div>

            <div className="navBar navBarEarth">
                <div className="navBarBrand">
                    <h2>MohConnect</h2>
                </div>
                <div className="navBarActions">
                    <IconButton className="navIconEarth" onClick={() => navigate("/history")} aria-label="History">
                        <RestoreIcon />
                    </IconButton>
                    <span className="navLinkEarth">History</span>
                    <button className="landingLink btnEarthGhost" onClick={() => {
                        localStorage.removeItem("token");
                        navigate("/auth");
                    }}>
                        Logout <LogoutIcon fontSize="inherit" style={{ marginLeft: 4 }} />
                    </button>
                </div>
            </div>

            <div className="meetContainer meetContainerEarth">
                <div className="leftPanel leftPanelEarth">
                    <div>
                        <p className="earthLead">Connect & Meet</p>
                        <h2>Step Into The Room</h2>
                        <p className="earthBody">
                            Real presence doesn't require a scheduling calendar.
                            Provide a room code shared by a peer or establish a new workspace to start streaming immediately.
                        </p>
                        <div className="meetJoinRow meetJoinRowEarth">
                            <TextField
                                onChange={e => setMeetingCode(e.target.value)}
                                id="outlined-basic"
                                placeholder="e.g. workspace-99"
                                variant="outlined"
                                size="small"
                                InputProps={{
                                    style: {
                                        fontFamily: "var(--font-display)",
                                        fontWeight: 700,
                                        letterSpacing: "0.02em"
                                    }
                                }}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        bgcolor: "var(--bg-secondary)",
                                        color: "var(--text-primary)",
                                        borderRadius: "0px",
                                        "& fieldset": {
                                            borderWidth: "2px",
                                            borderColor: "var(--border-color)"
                                        },
                                        "&:hover fieldset": {
                                            borderColor: "var(--border-color)"
                                        },
                                        "&.Mui-focused fieldset": {
                                            borderColor: "var(--accent-neon)"
                                        }
                                    }
                                }}
                            />
                            <button onClick={handleJoinVideoCall} className="landingBtn btnEarthPrimary">
                                Connect <ArrowForwardIcon fontSize="inherit" className="btn-arrow" />
                            </button>
                        </div>
                    </div>
                </div>
                <div className="rightPanel rightPanelEarth">
                    <MeetingRoomVisual />
                </div>
            </div>
        </div>
    )
}

export default withAuth(HomeComponent)