import { Server } from "socket.io"


let connections = {}
let messages = {}
let timeOnline = {}
let socketToRoom = {}

let rooms = {}

const nowIso = () => new Date().toISOString();

const safeString = (v, fallback = "") => {
    if (typeof v !== "string") return fallback;
    const s = v.trim();
    return s.length ? s : fallback;
}

const getRoomKeyFromJoin = (payload) => {
    if (typeof payload === "string") return payload;
    if (payload && typeof payload === "object") return safeString(payload.path, "");
    return "";
}

const getDisplayNameFromJoin = (payload) => {
    if (payload && typeof payload === "object") return safeString(payload.displayName, "");
    return "";
}

const ensureRoom = (roomKey) => {
    if (!rooms[roomKey]) {
        rooms[roomKey] = {
            hostId: null,
            locked: false,
            waitingRoomEnabled: true,
            participants: {},
            pending: {},
        };
    }
    return rooms[roomKey];
}

const emitRoomState = (io, roomKey) => {
    const room = rooms[roomKey];
    if (!room) return;
    const participants = Object.values(room.participants);
    const pending = Object.values(room.pending);
    io.to(roomKey).emit("room-state", {
        roomKey,
        hostId: room.hostId,
        locked: room.locked,
        waitingRoomEnabled: room.waitingRoomEnabled,
        participants,
        pending,
    });
}

export const connectToSocket = (server, { corsOrigin = "*" } = {}) => {
    const io = new Server(server, {
        cors: {
            origin: corsOrigin === "*" ? true : corsOrigin.split(",").map((s) => s.trim()),
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
            credentials: true
        }
    });


    io.on("connection", (socket) => {



        socket.on("join-call", (joinPayload) => {

            const roomKey = getRoomKeyFromJoin(joinPayload);
            if (!roomKey) return;

            const displayName = getDisplayNameFromJoin(joinPayload) || `Guest-${socket.id.slice(0, 5)}`;

            if (connections[roomKey] === undefined) {
                connections[roomKey] = []
            }
            connections[roomKey].push(socket.id)

            socketToRoom[socket.id] = roomKey;
            socket.join(roomKey);

            const room = ensureRoom(roomKey);
            timeOnline[socket.id] = new Date();

            if (!room.hostId) {
                room.hostId = socket.id;
            }

            const shouldWait = room.waitingRoomEnabled && room.locked && socket.id !== room.hostId;
            if (shouldWait) {
                room.pending[socket.id] = { socketId: socket.id, displayName, joinedAt: nowIso() };
                io.to(socket.id).emit("waiting-room", { status: "pending", roomKey });
                io.to(room.hostId).emit("waiting-room-update", { pending: Object.values(room.pending) });
                emitRoomState(io, roomKey);
                return;
            }

            room.participants[socket.id] = { socketId: socket.id, displayName, joinedAt: nowIso(), handRaised: false };

            for (let a = 0; a < connections[roomKey].length; a++) {
                io.to(connections[roomKey][a]).emit("user-joined", socket.id, connections[roomKey])
            }

            if (messages[roomKey] !== undefined) {
                for (let a = 0; a < messages[roomKey].length; ++a) {
                    io.to(socket.id).emit(
                        "chat-message",
                        messages[roomKey][a]['data'],
                        messages[roomKey][a]['sender'],
                        messages[roomKey][a]['socket-id-sender'],
                        messages[roomKey][a]['ts']
                    )
                }
            }

            io.to(socket.id).emit("waiting-room", { status: "admitted", roomKey });
            emitRoomState(io, roomKey);
        })

        socket.on("signal", (toId, message) => {
            io.to(toId).emit("signal", socket.id, message);
        })

        socket.on("chat-message", (data, sender) => {
            const roomKey = socketToRoom[socket.id];
            if (!roomKey || !connections[roomKey]) return;

            if (messages[roomKey] === undefined) {
                messages[roomKey] = []
            }

            const cleanSender = safeString(sender, "Guest");
            const cleanData = safeString(data, "");
            if (!cleanData) return;

            messages[roomKey].push({ 'sender': cleanSender, "data": cleanData, "socket-id-sender": socket.id, ts: nowIso() })

            connections[roomKey].forEach((elem) => {
                io.to(elem).emit("chat-message", cleanData, cleanSender, socket.id, nowIso())
            })

        })

        socket.on("set-display-name", (displayName) => {
            const roomKey = socketToRoom[socket.id];
            if (!roomKey) return;
            const room = rooms[roomKey];
            if (!room) return;
            const name = safeString(displayName, `Guest-${socket.id.slice(0, 5)}`);
            if (room.participants[socket.id]) {
                room.participants[socket.id].displayName = name;
            }
            if (room.pending[socket.id]) {
                room.pending[socket.id].displayName = name;
                if (room.hostId) {
                    io.to(room.hostId).emit("waiting-room-update", { pending: Object.values(room.pending) });
                }
            }
            emitRoomState(io, roomKey);
        })

        socket.on("host-set-room-lock", (locked) => {
            const roomKey = socketToRoom[socket.id];
            const room = roomKey ? rooms[roomKey] : null;
            if (!room || room.hostId !== socket.id) return;
            room.locked = Boolean(locked);
            emitRoomState(io, roomKey);
        })

        socket.on("host-admit", (socketIdToAdmit) => {
            const roomKey = socketToRoom[socket.id];
            const room = roomKey ? rooms[roomKey] : null;
            if (!room || room.hostId !== socket.id) return;
            const targetId = safeString(socketIdToAdmit, "");
            const pendingUser = room.pending[targetId];
            if (!pendingUser) return;

            delete room.pending[targetId];
            room.participants[targetId] = { socketId: targetId, displayName: pendingUser.displayName, joinedAt: pendingUser.joinedAt, handRaised: false };

            io.to(targetId).emit("waiting-room", { status: "admitted", roomKey });
            for (let a = 0; a < (connections[roomKey] || []).length; a++) {
                io.to(connections[roomKey][a]).emit("user-joined", targetId, connections[roomKey])
            }

            if (messages[roomKey] !== undefined) {
                for (let a = 0; a < messages[roomKey].length; ++a) {
                    io.to(targetId).emit(
                        "chat-message",
                        messages[roomKey][a]['data'],
                        messages[roomKey][a]['sender'],
                        messages[roomKey][a]['socket-id-sender'],
                        messages[roomKey][a]['ts']
                    )
                }
            }
            io.to(room.hostId).emit("waiting-room-update", { pending: Object.values(room.pending) });
            emitRoomState(io, roomKey);
        })

        socket.on("host-deny", (socketIdToDeny) => {
            const roomKey = socketToRoom[socket.id];
            const room = roomKey ? rooms[roomKey] : null;
            if (!room || room.hostId !== socket.id) return;
            const targetId = safeString(socketIdToDeny, "");
            const pendingUser = room.pending[targetId];
            if (!pendingUser) return;
            delete room.pending[targetId];
            io.to(targetId).emit("waiting-room", { status: "denied", roomKey });
            try { io.sockets.sockets.get(targetId)?.disconnect(true); } catch (e) { }
            io.to(room.hostId).emit("waiting-room-update", { pending: Object.values(room.pending) });
            emitRoomState(io, roomKey);
        })

        socket.on("host-kick", (socketIdToKick) => {
            const roomKey = socketToRoom[socket.id];
            const room = roomKey ? rooms[roomKey] : null;
            if (!room || room.hostId !== socket.id) return;
            const targetId = safeString(socketIdToKick, "");
            if (!room.participants[targetId]) return;
            io.to(targetId).emit("kicked", { roomKey });
            try { io.sockets.sockets.get(targetId)?.disconnect(true); } catch (e) { }
        })

        socket.on("host-mute-all", () => {
            const roomKey = socketToRoom[socket.id];
            const room = roomKey ? rooms[roomKey] : null;
            if (!room || room.hostId !== socket.id) return;
            io.to(roomKey).emit("mute-all", { by: socket.id });
        })

        socket.on("raise-hand", (isRaised) => {
            const roomKey = socketToRoom[socket.id];
            const room = roomKey ? rooms[roomKey] : null;
            if (!room || !room.participants[socket.id]) return;
            room.participants[socket.id].handRaised = Boolean(isRaised);
            emitRoomState(io, roomKey);
        })

        socket.on("reaction", (reaction) => {
            const roomKey = socketToRoom[socket.id];
            if (!roomKey) return;
            const r = safeString(reaction, "");
            if (!r) return;
            io.to(roomKey).emit("reaction", { from: socket.id, reaction: r, ts: nowIso() });
        })

        socket.on("disconnect", () => {

            var diffTime = Math.abs(timeOnline[socket.id] - new Date())

            const roomKey = socketToRoom[socket.id];
            delete socketToRoom[socket.id];

            var key

            for (const [k, v] of JSON.parse(JSON.stringify(Object.entries(connections)))) {

                for (let a = 0; a < v.length; ++a) {
                    if (v[a] === socket.id) {
                        key = k

                        for (let a = 0; a < connections[key].length; ++a) {
                            io.to(connections[key][a]).emit('user-left', socket.id)
                        }

                        var index = connections[key].indexOf(socket.id)

                        connections[key].splice(index, 1)


                        if (connections[key].length === 0) {
                            delete connections[key]
                            delete rooms[key];
                            delete messages[key];
                        }
                    }
                }

            }

            if (roomKey && rooms[roomKey]) {
                const room = rooms[roomKey];
                delete room.participants[socket.id];
                delete room.pending[socket.id];

                if (room.hostId === socket.id) {
                    const nextHostId = Object.keys(room.participants)[0] || null;
                    room.hostId = nextHostId;
                }

                if (room.hostId) {
                    io.to(room.hostId).emit("waiting-room-update", { pending: Object.values(room.pending) });
                }
                emitRoomState(io, roomKey);
            }

        })


    })


    return io;
}

