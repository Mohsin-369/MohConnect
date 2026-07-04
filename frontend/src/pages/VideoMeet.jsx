import React, { useCallback, useEffect, useRef, useState } from 'react'
import io from "socket.io-client";
import { Alert, Badge, Box, Chip, Divider, Drawer, IconButton, List, ListItem, ListItemText, Snackbar, Stack, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { Button } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff'
import styles from "../styles/videoComponent.module.css";
import CallEndIcon from '@mui/icons-material/CallEnd'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare'
import ChatIcon from '@mui/icons-material/Chat'
import PeopleIcon from '@mui/icons-material/People';
import PanToolAltIcon from '@mui/icons-material/PanToolAlt';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import server from '../environment';
import Ferrofluid from './Ferrofluid';



const server_url = server;

var connections = {};

const peerConfigConnections = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
}

function LobbyAudioVisualizer({ stream }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!stream) return;
        const audioTracks = stream.getAudioTracks();
        if (audioTracks.length === 0) return;

        let audioContext;
        let analyser;
        let source;
        let animationId;

        try {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioContext.createAnalyser();
            analyser.fftSize = 32;
            source = audioContext.createMediaStreamSource(stream);
            source.connect(analyser);

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');

            const draw = () => {
                if (!canvasRef.current) return;
                analyser.getByteFrequencyData(dataArray);
                const w = canvas.width;
                const h = canvas.height;
                ctx.clearRect(0, 0, w, h);

                const barWidth = w / bufferLength;
                let x = 0;

                    ctx.fillStyle = '#00FF66';
                for (let i = 0; i < bufferLength; i++) {
                    const value = dataArray[i];
                    const percent = value / 255;
                    const barHeight = percent * h * 0.85;
                    ctx.fillRect(x, h - barHeight, barWidth - 2, barHeight);
                    x += barWidth;
                }
                animationId = requestAnimationFrame(draw);
            };
            draw();
        } catch (e) {
            console.error(e);
        }

        return () => {
            if (animationId) cancelAnimationFrame(animationId);
            if (source) source.disconnect();
            if (audioContext) audioContext.close();
        };
    }, [stream]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontFamily: 'var(--font-display)', fontWeight: 700 }}>Mic Level Indicator</span>
            <canvas ref={canvasRef} width={140} height={20} style={{ background: 'rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
        </div>
    );
}

export default function VideoMeetComponent() {

    var socketRef = useRef();
    let socketIdRef = useRef();

    let localVideoref = useRef();
    const getUserMediaRef = useRef(() => {});
    const getDisplayMediaSuccessRef = useRef(() => {});
    const localThumbRef = useRef();
    const mainVideoref = useRef();

    let [videoAvailable, setVideoAvailable] = useState(true);

    let [audioAvailable, setAudioAvailable] = useState(true);

    let [video, setVideo] = useState(true);

    let [audio, setAudio] = useState(true);

    let [screen, setScreen] = useState(false);

    let [showModal, setModal] = useState(false);

    let [screenAvailable, setScreenAvailable] = useState(false);

    let [messages, setMessages] = useState([])

    let [message, setMessage] = useState("");

    let [newMessages, setNewMessages] = useState(0);

    let [askForUsername, setAskForUsername] = useState(true);

    let [username, setUsername] = useState("");
    const [roomState, setRoomState] = useState({
        hostId: null,
        locked: false,
        waitingRoomEnabled: true,
        participants: [],
        pending: [],
    });
    const [waitingStatus, setWaitingStatus] = useState("idle");
    const [participantsOpen, setParticipantsOpen] = useState(false);
    const [toast, setToast] = useState({ open: false, severity: "info", message: "" });

    const videoRef = useRef([])

    let [videos, setVideos] = useState([])
    const [pinnedSocketId, setPinnedSocketId] = useState(null);
    const pinnedSocketIdRef = useRef(null);
    const [activeLocalStream, setActiveLocalStream] = useState(null);

    useEffect(() => {
        pinnedSocketIdRef.current = pinnedSocketId;
    }, [pinnedSocketId])

    const updateRemoteStream = (socketListId, stream) => {
        setVideos((prev) => {
            const existingIndex = prev.findIndex((v) => v.socketId === socketListId);
            let next;

            if (existingIndex >= 0) {
                next = prev.map((v) => (v.socketId === socketListId ? { ...v, stream } : v));
            } else {
                next = [
                    ...prev,
                    { socketId: socketListId, stream, autoplay: true, playsinline: true },
                ];
            }

            videoRef.current = next;
            return next;
        });
    };

    const ensureLocalStream = () => {
        if (window.localStream !== undefined && window.localStream !== null) return window.localStream;
        let blackSilence = (...args) => new MediaStream([black(...args), silence()])
        window.localStream = blackSilence()
        return window.localStream;
    }

    const attachStreamToPeer = (pc, stream) => {
        const senders = pc.getSenders ? pc.getSenders() : [];
        if (senders && senders.length > 0) {
            stream.getTracks().forEach((track) => {
                const sender = senders.find((s) => s.track && s.track.kind === track.kind);
                if (sender && sender.replaceTrack) sender.replaceTrack(track);
                else if (pc.addTrack) pc.addTrack(track, stream);
            });
            return;
        }

        stream.getTracks().forEach((track) => {
            try {
                pc.addTrack(track, stream);
            } catch (e) { }
        });
    }

    const ensurePeerConnection = (socketListId) => {
        if (connections[socketListId]) return connections[socketListId];

        const pc = new RTCPeerConnection(peerConfigConnections);

        pc.onicecandidate = function (event) {
            if (event.candidate != null) {
                socketRef.current.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }))
            }
        }

        pc.ontrack = (event) => {
            const stream = event.streams && event.streams[0] ? event.streams[0] : null;
            if (stream) updateRemoteStream(socketListId, stream);
        };

        const local = ensureLocalStream();
        attachStreamToPeer(pc, local);

        connections[socketListId] = pc;
        return pc;
    }

    const setLocalVideoElements = (stream) => {
        if (localVideoref.current) localVideoref.current.srcObject = stream;
        if (localThumbRef.current) localThumbRef.current.srcObject = stream;
        if (!pinnedSocketIdRef.current && mainVideoref.current) {
            mainVideoref.current.srcObject = stream;
        }
        setActiveLocalStream(stream);
    }



    const getPermissions = useCallback(async () => {
        try {
            let videoOk = false;
            let audioOk = false;

            try {
                const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
                videoPermission.getTracks().forEach((t) => t.stop());
                videoOk = true;
            } catch {
                videoOk = false;
            }

            try {
                const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
                audioPermission.getTracks().forEach((t) => t.stop());
                audioOk = true;
            } catch {
                audioOk = false;
            }

            setVideoAvailable(videoOk);
            setAudioAvailable(audioOk);

            if (navigator.mediaDevices.getDisplayMedia) {
                setScreenAvailable(true);
            } else {
                setScreenAvailable(false);
            }

            if (videoOk || audioOk) {
                const userMediaStream = await navigator.mediaDevices.getUserMedia({ video: videoOk, audio: audioOk });
                if (userMediaStream) {
                    window.localStream = userMediaStream;
                    setLocalVideoElements(userMediaStream);
                }
            }
        } catch (error) {
            console.log(error);
        }
    }, []);

    useEffect(() => {
        getPermissions();
    }, [getPermissions])

    getUserMediaRef.current = () => {
        if ((video && videoAvailable) || (audio && audioAvailable)) {
            navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
                .then(getUserMediaSuccess)
                .then((stream) => { })
                .catch((e) => console.log(e))
        } else {
            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { }
        }
    };

    useEffect(() => {
        if (video !== undefined && audio !== undefined) {
            getUserMediaRef.current?.();
        }
    }, [video, audio, videoAvailable, audioAvailable])
    let getMedia = () => {
        setVideo(videoAvailable);
        setAudio(audioAvailable);
        connectToSocketServer();

    }




    function getUserMediaSuccess(stream) {
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        window.localStream = stream
        setLocalVideoElements(stream);

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            attachStreamToPeer(connections[id], window.localStream)

            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setVideo(false);
            setAudio(false);

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            setLocalVideoElements(window.localStream);

            for (let id in connections) {
                attachStreamToPeer(connections[id], window.localStream)

                connections[id].createOffer().then((description) => {
                    connections[id].setLocalDescription(description)
                        .then(() => {
                            socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                        })
                        .catch(e => console.log(e))
                })
            }
        })
    }

    function getDisplayMediaSuccess(stream) {
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        window.localStream = stream
        setLocalVideoElements(stream);

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            attachStreamToPeer(connections[id], window.localStream)

            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setScreen(false)

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            setLocalVideoElements(window.localStream);

            getUserMediaRef.current?.();

        })
    }
    getDisplayMediaSuccessRef.current = getDisplayMediaSuccess;

    useEffect(() => {
        const pinned = pinnedSocketId ? videos.find(v => v.socketId === pinnedSocketId) : null;
        const mainStream = pinned?.stream || window.localStream || null;
        if (mainVideoref.current && mainStream) {
            mainVideoref.current.srcObject = mainStream;
        }
    }, [pinnedSocketId, videos])

    let gotMessageFromServer = (fromId, message) => {
        var signal = JSON.parse(message)

        if (fromId !== socketIdRef.current) {
            if (!connections[fromId]) {
                ensurePeerConnection(fromId);
            }
            if (signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }))
                            }).catch(e => console.log(e))
                        }).catch(e => console.log(e))
                    }
                }).catch(e => console.log(e))
            }

            if (signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e))
            }
        }
    }




    let connectToSocketServer = () => {
        socketRef.current = io.connect(server_url, { secure: false })

        socketRef.current.on('signal', gotMessageFromServer)

        socketRef.current.on('connect', () => {
            socketRef.current.emit('join-call', { path: window.location.href, displayName: username })
            socketIdRef.current = socketRef.current.id
            socketRef.current.emit("set-display-name", username);

            socketRef.current.on('chat-message', addMessage)
            socketRef.current.on('room-state', (state) => {
                setRoomState((prev) => ({ ...prev, ...state }));
            })
            socketRef.current.on('waiting-room', ({ status }) => {
                setWaitingStatus(status);
                if (status === "denied") {
                    setToast({ open: true, severity: "error", message: "Host denied your request to join." });
                    setTimeout(() => (window.location.href = "/"), 900);
                }
                if (status === "pending") {
                    setToast({ open: true, severity: "info", message: "Waiting for host to admit you..." });
                }
            })
            socketRef.current.on('kicked', () => {
                setToast({ open: true, severity: "error", message: "You were removed by the host." });
                setTimeout(() => (window.location.href = "/"), 800);
            })
            socketRef.current.on('mute-all', () => {
                setAudio(false);
                setToast({ open: true, severity: "info", message: "Host requested everyone to mute." });
            })
            socketRef.current.on('reaction', ({ from, reaction }) => {
                const who = from === socketIdRef.current ? "You" : "Someone";
                setToast({ open: true, severity: "success", message: `${who} reacted: ${reaction}` });
            })

            socketRef.current.on('user-left', (id) => {
                setVideos((videos) => {
                    const next = videos.filter((video) => video.socketId !== id);
                    videoRef.current = next;
                    return next;
                })
                try {
                    connections[id]?.close?.();
                } catch (e) { }
                delete connections[id];
                if (pinnedSocketIdRef.current === id) {
                    setPinnedSocketId(null);
                }
            })

            socketRef.current.on('user-joined', (id, clients) => {
                clients.forEach((socketListId) => {
                    if (socketListId === socketIdRef.current) return;

                    ensurePeerConnection(socketListId);
                })

                if (id === socketIdRef.current) {
                    for (let id2 in connections) {
                        if (id2 === socketIdRef.current) continue

                        ensurePeerConnection(id2);

                        connections[id2].createOffer().then((description) => {
                            connections[id2].setLocalDescription(description)
                                .then(() => {
                                    socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
                                })
                                .catch(e => console.log(e))
                        })
                    }
                }
            })
        })
    }

    let silence = () => {
        let ctx = new AudioContext()
        let oscillator = ctx.createOscillator()
        let dst = oscillator.connect(ctx.createMediaStreamDestination())
        oscillator.start()
        ctx.resume()
        return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false })
    }
    let black = ({ width = 640, height = 480 } = {}) => {
        let canvas = Object.assign(document.createElement("canvas"), { width, height })
        canvas.getContext('2d').fillRect(0, 0, width, height)
        let stream = canvas.captureStream()
        return Object.assign(stream.getVideoTracks()[0], { enabled: false })
    }

    let handleVideo = () => {
        setVideo(!video);
    }
    let handleAudio = () => {
        setAudio(!audio)
    }

    useEffect(() => {
        if (screen) {
            if (navigator.mediaDevices.getDisplayMedia) {
                navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
                    .then((stream) => getDisplayMediaSuccessRef.current(stream))
                    .then((stream) => { })
                    .catch((e) => console.log(e))
            }
        }
    }, [screen])
    let handleScreen = () => {
        setScreen(!screen);
    }

    let handleEndCall = () => {
        try {
            let tracks = localVideoref.current.srcObject.getTracks()
            tracks.forEach(track => track.stop())
        } catch (e) { }
        window.location.href = "/"
    }

    const addMessage = (data, sender, socketIdSender, ts) => {
        setMessages((prevMessages) => [
            ...prevMessages,
            { sender: sender, data: data, ts: ts || new Date().toISOString() }
        ]);
        if (socketIdSender !== socketIdRef.current) {
            setNewMessages((prevNewMessages) => prevNewMessages + 1);
        }
    };



    let sendMessage = () => {
        if (!message.trim()) return;
        socketRef.current.emit('chat-message', message, username)
        setMessage("");
    }

    
    let connect = () => {
        if (!username.trim()) {
            setToast({ open: true, severity: "warning", message: "Please enter a display name." });
            return;
        }
        setAskForUsername(false);
        getMedia();
    }

    const isHost = roomState?.hostId && socketIdRef.current && roomState.hostId === socketIdRef.current;
    const handleRaiseHand = () => {
        const me = roomState.participants?.find((p) => p.socketId === socketIdRef.current);
        const next = !(me?.handRaised);
        socketRef.current?.emit?.("raise-hand", next);
    }
    const handleReact = (reaction) => {
        socketRef.current?.emit?.("reaction", reaction);
    }
    const handleToggleLock = () => {
        socketRef.current?.emit?.("host-set-room-lock", !roomState.locked);
    }
    const handleMuteAll = () => {
        socketRef.current?.emit?.("host-mute-all");
    }
    const handleAdmit = (id) => socketRef.current?.emit?.("host-admit", id);
    const handleDeny = (id) => socketRef.current?.emit?.("host-deny", id);
    const handleKick = (id) => socketRef.current?.emit?.("host-kick", id);

    const getParticipantName = (socketListId) => {
        const participant = roomState.participants.find((p) => p.socketId === socketListId);
        return participant ? participant.displayName : (socketListId === "local" ? "You" : socketListId);
    };

    const getGridColumns = (count) => {
        if (count <= 1) return "1fr";
        if (count === 2) return "1fr 1fr";
        if (count <= 4) return "repeat(2, 1fr)";
        return "repeat(3, 1fr)";
    };

    return (
        <div>

            {askForUsername === true ?

                <div className="landingNew" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, position: "relative" }}>
                    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
                        <Ferrofluid
                            colors={["#ffffff","#ffffff","#ffffff"]}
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
                    <div style={{ 
                        width: "min(920px, 100%)", 
                        background: "var(--bg-secondary)", 
                        border: "2px solid var(--border-color)", 
                        boxShadow: "var(--card-shadow)",
                        padding: 24, 
                        display: "grid", 
                        gridTemplateColumns: "1.1fr 0.9fr", 
                        gap: 24,
                        color: "var(--text-primary)",
                        zIndex: 1
                    }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "var(--font-display)", textTransform: "uppercase" }}>Lobby</Typography>

                            </div>
                            <Typography sx={{ opacity: 0.8, mb: 3 }}>Configure your environment before establishing a peer-to-peer connection.</Typography>
                            
                            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 24 }}>
                                <TextField
                                    id="outlined-basic"
                                    placeholder="Your display name"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    variant="outlined"
                                    size="small"
                                    InputProps={{
                                        style: {
                                            fontFamily: "var(--font-display)",
                                            fontWeight: 700
                                        }
                                    }}
                                    sx={{
                                        flex: 1,
                                        minWidth: "200px",
                                        "& .MuiOutlinedInput-root": {
                                            borderRadius: "0px",
                                            bgcolor: "var(--bg-tertiary)",
                                            color: "var(--text-primary)",
                                            "& fieldset": { borderWidth: "2px", borderColor: "var(--border-color)" },
                                            "&:hover fieldset": { borderColor: "var(--border-color)" },
                                            "&.Mui-focused fieldset": { borderColor: "var(--accent-neon)" }
                                        }
                                    }}
                                />
                                <button onClick={connect} className="landingBtn">
                                    Join Meeting
                                </button>
                                <button onClick={() => window.location.href = "/"} className="landingSecondary">
                                    Back
                                </button>
                            </div>
                            
                            <Divider sx={{ my: 3, borderColor: "var(--border-color)", borderWidth: "1px" }} />
                            
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                                <Chip label={videoAvailable ? "Camera ready" : "No camera"} color={videoAvailable ? "success" : "default"} variant="outlined" sx={{ borderRadius: 0, fontWeight: 700, borderColor: "var(--border-color)", color: "var(--text-primary)" }} />
                                <Chip label={audioAvailable ? "Mic ready" : "No mic"} color={audioAvailable ? "success" : "default"} variant="outlined" sx={{ borderRadius: 0, fontWeight: 700, borderColor: "var(--border-color)", color: "var(--text-primary)" }} />
                                <Chip label={screenAvailable ? "Screen sharing active" : "No screen support"} color={screenAvailable ? "success" : "default"} variant="outlined" sx={{ borderRadius: 0, fontWeight: 700, borderColor: "var(--border-color)", color: "var(--text-primary)" }} />
                            </Stack>

                            {activeLocalStream && <LobbyAudioVisualizer stream={activeLocalStream} />}
                        </div>
                        <div style={{ 
                            background: "#000000", 
                            border: "2px solid var(--border-color)", 
                            padding: 10,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: "8px",
                            boxShadow: "var(--card-shadow)",
                            overflow: "hidden"
                        }}>
                            <video ref={localVideoref} autoPlay muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }}></video>
                        </div>
                    </div>
                </div> :


                <div className={styles.meetVideoContainer}>

                    {waitingStatus === "pending" ? (
                        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 24, zIndex: 5 }}>
                            <div style={{ width: "min(560px, 100%)", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.18)", color: "white", borderRadius: 16, padding: 18 }}>
                                <Typography variant="h5" sx={{ fontWeight: 800 }}>Waiting room</Typography>
                                <Typography sx={{ mt: 1, opacity: 0.9 }}>
                                    The host has locked this room. Please wait to be admitted.
                                </Typography>
                                <Divider sx={{ my: 2, borderColor: "rgba(255,255,255,0.18)" }} />
                                <Stack direction="row" spacing={1}>
                                    <Chip label={`Name: ${username}`} size="small" />
                                    <Chip label={`Room: ${window.location.pathname.replace("/", "") || "meeting"}`} size="small" />
                                </Stack>
                                <Button
                                    variant="outlined"
                                    sx={{ mt: 2, color: "white", borderColor: "rgba(255,255,255,0.4)" }}
                                    onClick={() => (window.location.href = "/")}
                                >
                                    Leave
                                </Button>
                            </div>
                        </div>
                    ) : null}

                    <div className={styles.mainContainerRow}>
                        
                        <div className={styles.videoSection}>
                            {pinnedSocketId === null ? (
                                // GRID MODE
                                <div 
                                    className={styles.videoGrid}
                                    style={{
                                        gridTemplateColumns: getGridColumns(videos.length + 1)
                                    }}
                                >
                                    {/* Local User */}
                                    <div className={styles.gridVideoWrapper} onClick={() => setPinnedSocketId("local")}>
                                        <video
                                            ref={ref => {
                                                if (ref) {
                                                    ref.srcObject = activeLocalStream;
                                                    localThumbRef.current = ref;
                                                }
                                            }}
                                            autoPlay
                                            playsInline
                                            muted
                                            className={styles.gridVideo}
                                            style={{ transform: "scaleX(-1)" }}
                                        />
                                        <div className={styles.videoLabel}>You (Local)</div>
                                    </div>

                                    {/* Remote Users */}
                                    {videos.map((video) => {
                                        const pName = getParticipantName(video.socketId);
                                        return (
                                            <div 
                                                key={video.socketId} 
                                                className={styles.gridVideoWrapper}
                                                onClick={() => setPinnedSocketId(video.socketId)}
                                            >
                                                <video
                                                    ref={ref => {
                                                        if (ref && video.stream) {
                                                            ref.srcObject = video.stream;
                                                        }
                                                    }}
                                                    autoPlay
                                                    playsInline
                                                    className={styles.gridVideo}
                                                />
                                                <div className={styles.videoLabel}>{pName}</div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                // FOCUS MODE (minimized on the left, focused on the right)
                                <div className={styles.focusLayout}>
                                    {/* Minimized Column */}
                                    <div className={styles.minimizedColumn}>
                                        {/* Local Mini Video (if not focused) */}
                                        {pinnedSocketId !== "local" && (
                                            <div className={styles.minimizedVideoWrapper} onClick={() => setPinnedSocketId("local")}>
                                                <video
                                                    ref={ref => {
                                                        if (ref) {
                                                            ref.srcObject = activeLocalStream;
                                                            localThumbRef.current = ref;
                                                        }
                                                    }}
                                                    autoPlay
                                                    playsInline
                                                    muted
                                                    className={styles.minimizedVideo}
                                                    style={{ transform: "scaleX(-1)" }}
                                                />
                                                <div className={styles.videoLabel}>You</div>
                                            </div>
                                        )}

                                        {/* Remote Mini Videos (excluding the focused one) */}
                                        {videos.map((video) => {
                                            if (pinnedSocketId === video.socketId) return null;
                                            const pName = getParticipantName(video.socketId);
                                            return (
                                                <div 
                                                    key={video.socketId} 
                                                    className={styles.minimizedVideoWrapper}
                                                    onClick={() => setPinnedSocketId(video.socketId)}
                                                >
                                                    <video
                                                        ref={ref => {
                                                            if (ref && video.stream) {
                                                                ref.srcObject = video.stream;
                                                            }
                                                        }}
                                                        autoPlay
                                                        playsInline
                                                        className={styles.minimizedVideo}
                                                    />
                                                    <div className={styles.videoLabel}>{pName}</div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Focused Video Area */}
                                    <div className={styles.focusedVideoArea}>
                                        {pinnedSocketId === "local" ? (
                                            <video
                                                ref={ref => {
                                                    if (ref) {
                                                        ref.srcObject = activeLocalStream;
                                                        mainVideoref.current = ref;
                                                    }
                                                }}
                                                autoPlay
                                                playsInline
                                                muted
                                                onClick={() => setPinnedSocketId(null)}
                                                className={styles.focusedVideo}
                                                style={{ transform: "scaleX(-1)" }}
                                            />
                                        ) : (
                                            (() => {
                                                const focusedVideoObj = videos.find(v => v.socketId === pinnedSocketId);
                                                return (
                                                    <video
                                                        ref={ref => {
                                                            if (ref) {
                                                                if (focusedVideoObj?.stream) {
                                                                    ref.srcObject = focusedVideoObj.stream;
                                                                }
                                                                mainVideoref.current = ref;
                                                            }
                                                        }}
                                                        autoPlay
                                                        playsInline
                                                        onClick={() => setPinnedSocketId(null)}
                                                        className={styles.focusedVideo}
                                                    />
                                                );
                                            })()
                                        )}
                                        <div className={styles.videoLabel}>
                                            {pinnedSocketId === "local" ? "You (Focused)" : `${getParticipantName(pinnedSocketId)} (Focused)`}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Side Chat Panel (if open) */}
                        {showModal && (
                            <div className={styles.sideChatPanel}>
                                <div className={styles.chatRoom} style={{ padding: '16px' }}>
                                    <div className={styles.chatContainer}>
                                        <div className={styles.chatHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <h1>Chat</h1>
                                                <p className={styles.chatSubTitle} style={{ margin: '2px 0' }}>Room chat</p>
                                            </div>
                                            <IconButton onClick={() => setModal(false)} size="small" style={{ border: 'none', background: 'transparent' }}>
                                                <span style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>&times;</span>
                                            </IconButton>
                                        </div>

                                        <div className={styles.chattingDisplay} style={{ marginBottom: '60px' }}>
                                            {messages.length !== 0 ? messages.map((item, index) => {
                                                const time = item.ts ? new Date(item.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
                                                const isMe = item.sender === username;
                                                return (
                                                    <div className={`${styles.chatMsgRow} ${isMe ? styles.chatMsgRowMe : ""}`} key={index}>
                                                        <div className={`${styles.chatBubble} ${isMe ? styles.chatBubbleMe : styles.chatBubbleOther}`}>
                                                            <div className={styles.chatMeta}>
                                                                <span className={styles.chatSender}>{isMe ? "You" : item.sender}</span>
                                                                <span className={styles.chatTime}>{time}</span>
                                                            </div>
                                                            <div className={styles.chatText}>{item.data}</div>
                                                        </div>
                                                    </div>
                                                )
                                            }) : <p style={{ opacity: 0.5, textAlign: 'center', marginTop: '20px' }}>No Messages Yet</p>}
                                        </div>

                                        <div className={styles.chattingArea} style={{ padding: '8px 0 0' }}>
                                            <TextField
                                                value={message}
                                                onChange={(e) => setMessage(e.target.value)}
                                                id="outlined-basic"
                                                placeholder="Message..."
                                                variant="outlined"
                                                size="small"
                                                fullWidth
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" && !e.shiftKey) {
                                                        e.preventDefault();
                                                        sendMessage();
                                                    }
                                                }}
                                            />
                                            <Button className={styles.sendBtn} variant='contained' onClick={sendMessage}>Send</Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <Drawer
                        anchor="right"
                        open={participantsOpen}
                        onClose={() => setParticipantsOpen(false)}
                    >
                        <Box sx={{ width: 360, p: 2 }}>
                            <Stack direction="row" alignItems="center" justifyContent="space-between">
                                <Typography variant="h6" sx={{ fontWeight: 700 }}>Participants</Typography>
                                <Chip size="small" label={`${roomState.participants?.length || 0}`} />
                            </Stack>
                            <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
                                {isHost ? "You are the host" : "In meeting"}
                            </Typography>

                            <Divider sx={{ my: 2 }} />

                            {isHost && (
                                <Box sx={{ mb: 2 }}>
                                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            {roomState.locked ? <LockIcon fontSize="small" /> : <LockOpenIcon fontSize="small" />}
                                            <Typography>Room lock</Typography>
                                        </Stack>
                                        <Switch checked={Boolean(roomState.locked)} onChange={handleToggleLock} />
                                    </Stack>
                                    <Button fullWidth variant="outlined" sx={{ mt: 1 }} onClick={handleMuteAll}>
                                        Mute all
                                    </Button>
                                </Box>
                            )}

                            {isHost && (roomState.pending?.length || 0) > 0 && (
                                <Box sx={{ mb: 2 }}>
                                    <Typography sx={{ fontWeight: 700, mb: 1 }}>
                                        Waiting room ({roomState.pending.length})
                                    </Typography>
                                    <List dense>
                                        {roomState.pending.map((p) => (
                                            <ListItem key={p.socketId} secondaryAction={
                                                <Stack direction="row" spacing={1}>
                                                    <Button size="small" variant="contained" onClick={() => handleAdmit(p.socketId)}>Admit</Button>
                                                    <Button size="small" variant="outlined" color="error" onClick={() => handleDeny(p.socketId)}>Deny</Button>
                                                </Stack>
                                            }>
                                                <ListItemText
                                                    primary={p.displayName || p.socketId}
                                                    secondary="Waiting"
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                    <Divider sx={{ my: 2 }} />
                                </Box>
                            )}

                            <Typography sx={{ fontWeight: 700, mb: 1 }}>In call</Typography>
                            <List dense>
                                {(roomState.participants || []).map((p) => {
                                    const isMe = p.socketId === socketIdRef.current;
                                    const isPHost = p.socketId === roomState.hostId;
                                    return (
                                        <ListItem
                                            key={p.socketId}
                                            secondaryAction={
                                                isHost && !isMe ? (
                                                    <Button size="small" color="error" onClick={() => handleKick(p.socketId)}>Remove</Button>
                                                ) : null
                                            }
                                        >
                                            <ListItemText
                                                primary={
                                                    <span>
                                                        {p.displayName || p.socketId}{isMe ? " (You)" : ""}{" "}
                                                        {isPHost ? <Chip size="small" label="Host" sx={{ ml: 1 }} /> : null}
                                                        {p.handRaised ? <Chip size="small" label="Hand" sx={{ ml: 1 }} /> : null}
                                                    </span>
                                                }
                                                secondary={p.socketId}
                                            />
                                        </ListItem>
                                    )
                                })}
                            </List>
                        </Box>
                    </Drawer>

                    <div className={styles.buttonContainers}>
                        <IconButton onClick={handleVideo} style={{ color: "white" }}>
                            {(video === true) ? <VideocamIcon /> : <VideocamOffIcon />}
                        </IconButton>
                        <IconButton onClick={handleEndCall} style={{ color: "red" }}>
                            <CallEndIcon  />
                        </IconButton>
                        <IconButton onClick={handleAudio} style={{ color: "white" }}>
                            {audio === true ? <MicIcon /> : <MicOffIcon />}
                        </IconButton>

                        {screenAvailable === true ?
                            <IconButton onClick={handleScreen} style={{ color: "white" }}>
                                {screen === true ? <ScreenShareIcon /> : <StopScreenShareIcon />}
                            </IconButton> : <></>}

                        <Badge badgeContent={newMessages} max={999} color='orange'>
                            <IconButton onClick={() => setModal(!showModal)} style={{ color: "white" }}>
                                <ChatIcon />                        </IconButton>
                        </Badge>

                        <Tooltip title="Participants">
                            <IconButton onClick={() => setParticipantsOpen(true)} style={{ color: "white" }}>
                                <PeopleIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Raise hand">
                            <IconButton onClick={handleRaiseHand} style={{ color: "white" }}>
                                <PanToolAltIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="React">
                            <IconButton onClick={() => handleReact("😊")} style={{ color: "white" }}>
                                <SentimentSatisfiedAltIcon />
                            </IconButton>
                        </Tooltip>

                    </div>

                </div>

            }

            <Snackbar
                open={toast.open}
                autoHideDuration={3500}
                onClose={() => setToast((t) => ({ ...t, open: false }))}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert
                    severity={toast.severity}
                    variant="filled"
                    onClose={() => setToast((t) => ({ ...t, open: false }))}
                    sx={{ width: "100%" }}
                >
                    {toast.message}
                </Alert>
            </Snackbar>

        </div>
    )
}
