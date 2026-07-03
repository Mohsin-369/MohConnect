import React from 'react'
import "../App.css"
import { Link, useNavigate } from 'react-router-dom'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Ferrofluid from './Ferrofluid';


function P2PConnectionVisual() {
    return (
        <svg viewBox="0 0 600 280" className="p2p-svg" xmlns="http://www.w3.org/2000/svg">
            <defs>

                <filter id="glow-active" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                

                <linearGradient id="avatarGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--accent-neon)" />
                    <stop offset="100%" stopColor="#FFA462" />
                </linearGradient>
                <linearGradient id="avatarGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00FF66" />
                    <stop offset="100%" stopColor="#62FFA4" />
                </linearGradient>
                <linearGradient id="avatarGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00E5FF" />
                    <stop offset="100%" stopColor="#62F1FF" />
                </linearGradient>
                <linearGradient id="avatarGrad4" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8A2BE2" />
                    <stop offset="100%" stopColor="#C78FFF" />
                </linearGradient>
            </defs>


            
    <g transform="translate(15, 15)">
                <rect x="0" y="0" width="275" height="110" fill="#151518" stroke="var(--border-soft)" strokeWidth="1.5" rx="8" />
                <g transform="translate(137, 50)">
                    <circle cx="0" cy="-12" r="18" fill="url(#avatarGrad1)" />
                    <path d="M -30,22 C -30,6 -18,8 0,8 C 18,8 30,6 30,22 Z" fill="url(#avatarGrad1)" />
                    <circle cx="0" cy="-12" r="28" fill="none" stroke="var(--accent-neon)" strokeWidth="1.5" opacity="0.5">
                        <animate attributeName="r" values="22;35;22" dur="2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.7;0;0.7" dur="2s" repeatCount="indefinite" />
                    </circle>
                </g>
                <g transform="translate(20, 85)" fill="var(--accent-neon)">
                    <rect x="0" y="0" width="3" height="10" rx="1.5"><animate attributeName="height" values="4;14;4" dur="0.8s" repeatCount="indefinite" /></rect>
                    <rect x="5" y="0" width="3" height="14" rx="1.5"><animate attributeName="height" values="8;18;8" dur="0.6s" repeatCount="indefinite" /></rect>
                    <rect x="10" y="0" width="3" height="8" rx="1.5"><animate attributeName="height" values="3;10;3" dur="0.9s" repeatCount="indefinite" /></rect>
                </g>
                <rect x="15" y="15" width="95" height="20" fill="rgba(0,0,0,0.6)" rx="4" />
                <text x="25" y="28" fontFamily="sans-serif" fontSize="10" fontWeight="bold" fill="#FAF9F6">Mohsin (Host)</text>
                <circle cx="100" cy="25" r="3" fill="#00FF66" />
            </g>

            <g transform="translate(310, 15)">
                <rect x="0" y="0" width="275" height="110" fill="#151518" stroke="var(--border-soft)" strokeWidth="1.5" rx="8" />
                <g transform="translate(137, 50)">
                    <circle cx="0" cy="-12" r="18" fill="url(#avatarGrad2)" />
                    <path d="M -30,22 C -30,6 -18,8 0,8 C 18,8 30,6 30,22 Z" fill="url(#avatarGrad2)" />
                </g>
                <rect x="15" y="15" width="60" height="20" fill="rgba(0,0,0,0.6)" rx="4" />
                <text x="25" y="28" fontFamily="sans-serif" fontSize="10" fill="#FAF9F6">Sarah</text>
                <g transform="translate(245, 15)">
                    <rect x="0" y="0" width="18" height="18" rx="4" fill="rgba(255,59,48,0.2)" stroke="#FF3B30" strokeWidth="1" />
                    <path d="M 5,5 L 13,13 M 9,3 L 9,9" stroke="#FF3B30" strokeWidth="1.5" strokeLinecap="round" />
                </g>
            </g>

            <g transform="translate(15, 140)">
                <rect x="0" y="0" width="275" height="110" fill="#151518" stroke="var(--border-soft)" strokeWidth="1.5" rx="8" />
                <g transform="translate(137, 50)">
                    <circle cx="0" cy="-12" r="18" fill="url(#avatarGrad3)" />
                    <path d="M -30,22 C -30,6 -18,8 0,8 C 18,8 30,6 30,22 Z" fill="url(#avatarGrad3)" />
                </g>
                <rect x="5" y="5" width="265" height="100" fill="none" stroke="rgba(255,255,255,0.05)" strokeDasharray="6,6" rx="6" />
                <text x="137" y="90" fontFamily="sans-serif" fontSize="9" fill="var(--text-secondary)" textAnchor="middle">[ Camera Off ]</text>
                <rect x="15" y="15" width="60" height="20" fill="rgba(0,0,0,0.6)" rx="4" />
                <text x="25" y="28" fontFamily="sans-serif" fontSize="10" fill="#FAF9F6">Alex</text>
            </g>

            <g transform="translate(310, 140)">
                <rect x="0" y="0" width="275" height="110" fill="#151518" stroke="var(--border-soft)" strokeWidth="1.5" rx="8" />
                <g transform="translate(137, 50)">
                    <circle cx="0" cy="-12" r="18" fill="url(#avatarGrad4)" />
                    <path d="M -30,22 C -30,6 -18,8 0,8 C 18,8 30,6 30,22 Z" fill="url(#avatarGrad4)" />
                </g>
                <rect x="15" y="15" width="60" height="20" fill="rgba(0,0,0,0.6)" rx="4" />
                <text x="25" y="28" fontFamily="sans-serif" fontSize="10" fill="#FAF9F6">Elena</text>
            </g>

            <g transform="translate(200, 240)">
                <rect x="0" y="0" width="200" height="30" fill="rgba(0, 0, 0, 0.85)" stroke="var(--border-color)" strokeWidth="1.5" rx="15" />
                
                <g transform="translate(25, 15)">
                    <circle r="10" fill="rgba(255,255,255,0.1)" />
                    <path d="M -3,-4 L 3,-4 M 0,-6 L 0,2 M -2,2 L 2,2" stroke="#FAF9F6" strokeWidth="1.5" strokeLinecap="round" />
                </g>
                <g transform="translate(65, 15)">
                    <circle r="10" fill="rgba(255,255,255,0.1)" />
                    <path d="M -4,-3 L 2,-3 L 2,3 L -4,3 Z M 2,-1 L 5,-3 L 5,3 L 2,1" fill="none" stroke="#FAF9F6" strokeWidth="1.5" strokeLinejoin="round" />
                </g>
                <g transform="translate(105, 15)">
                    <circle r="10" fill="rgba(255,255,255,0.1)" />
                    <path d="M -5,3 L 5,3 M -3,-2 L 0,-5 L 3,-2 M 0,-5 L 0,2" fill="none" stroke="#FAF9F6" strokeWidth="1.5" strokeLinecap="round" />
                </g>
                <g transform="translate(145, 15)">
                    <circle r="10" fill="#FF3B30" />
                    <path d="M -4,-2 C -2,-4 2,-4 4,-2 M -5,1 C -3,-2 3,-2 5,1" fill="none" stroke="#FAF9F6" strokeWidth="1.5" strokeLinecap="round" />
                </g>
            </g>
        </svg>
    );
}

export default function LandingPage() {
    const router = useNavigate();

    return (
        <div className='landingNew'>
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
            
            <nav className="landingNav">
                <div className='navHeader'>
                    <h2>MohConnect</h2>
                </div>
                <div className='navlist'>
                    <button className="landingLink" onClick={() => router("/aljk23")}>
                        Guest <ArrowForwardIcon fontSize="inherit" className="btn-arrow" />
                    </button>
                    <button className="landingLink" onClick={() => router("/auth")}>Register</button>
                    <button className="landingBtn" onClick={() => router("/auth")}>Login</button>
                </div>
            </nav>

            <div className="landingHero">
                <div className="landingCopy">
                    <p className="landingPill">Presence beats distance</p>
                    <h1 className="landingTitle">
                        Connect <span>Directly</span>.
                    </h1>
                    <p className="landingSub">
                        An expressive, high-performance space for raw voice and video. 
                        No bloated social tools or endless trackers. Simply share a code, 
                        establish a handshake, and communicate peer-to-peer.
                    </p>

                    <div className="landingCtas">
                        <Link className="landingPrimary" to={"/auth"}>
                            Get started <ArrowForwardIcon fontSize="small" className="btn-arrow" />
                        </Link>
                        <button className="landingSecondary" onClick={() => router("/home")}>
                            Join with code
                        </button>
                    </div>
                </div>

                <div className="landingVisual">
                    <div className="landingCard landingCardVisual">
                        <div className="landingCardTop">
                            <span className="landingCardTitle">Secure P2P Connection // Peer-To-Peer Mesh</span>
                            <div className="dots-wrapper">
                                <div className="dot dotG"></div>
                                <div className="dot dotY"></div>
                                <div className="dot dotR"></div>
                            </div>
                        </div>
                        <div className="landingCardBody visualBody">
                            <P2PConnectionVisual />
                        </div>
                    </div>

                    <div className="landingCard landingCardD">
                        <div className="tech-details-row">
                            <span className="tech-spec">01 / connect</span>
                            <span className="tech-spec">02 / meet</span>
                            <span className="tech-spec">03 / share</span>
                            <span className="tech-spec">04 / chat</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
