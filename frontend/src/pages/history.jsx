import React, { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { IconButton } from '@mui/material';
import '../App.css';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Silk from './Silk';

export default function History() {
    const { getHistoryOfUser } = useContext(AuthContext);

    const [meetings, setMeetings] = useState([])
    const routeTo = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const history = await getHistoryOfUser();
                setMeetings(history);
            } catch {
            }
        }
        fetchHistory();
    }, [getHistoryOfUser])

    let formatDate = (dateString) => {
        const date = dateString ? new Date(dateString) : new Date();
        if (Number.isNaN(date.getTime())) return "—";
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    return (
        <div className="pageEarthWrap historyPageEarth" style={{ position: 'relative' }}>
            <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
                <Silk
                    speed={2.9}
                    scale={0.5}
                    color="#ffffff"
                    noiseIntensity={1.1}
                    rotation={0}
                />
            </div>
            <div className="navBar navBarEarth historyNavEarth" style={{ position: "relative", zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <IconButton className="navIconEarth" onClick={() => routeTo("/home")} aria-label="Home">
                        <ArrowBackIcon />
                    </IconButton>
                    <div className="historyNavTitles">
                        <h2 className="historyTitleEarth">Meeting Trail</h2>
                        <p className="historySubtitleEarth">A log of room codes you have established or joined.</p>
                    </div>
                </div>
                <div className="navBarActions">

                    <button className="landingLink" onClick={() => routeTo("/home")}>
                        Home
                    </button>
                </div>
            </div>

            <div className="historyListEarth" style={{ position: "relative", zIndex: 1 }}>
                {(meetings.length !== 0) ? meetings.map((e, i) => (
                    <Card key={`${e.meetingCode}-${e.date ?? i}`} className="historyCardEarth" elevation={0}>
                        <CardContent>
                            <Typography className="historyCardCode" gutterBottom>
                                {e.meetingCode}
                            </Typography>
                            <Typography className="historyCardDate">
                                Joined // {formatDate(e.date)}
                            </Typography>
                        </CardContent>
                    </Card>
                )) : (
                    <Typography className="historyEmptyEarth">
                        No active history entries. Create a meeting room from the home screen to register your first session logs.
                    </Typography>
                )}
            </div>
        </div>
    )
}
