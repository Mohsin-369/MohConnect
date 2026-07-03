import httpStatus from "http-status";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import bcrypt, { hash } from "bcrypt"

import crypto from "crypto"
import { Meeting } from "../models/meeting.model.js";

const memoryStore = {
    usersByUsername: new Map(),
    usernameByToken: new Map(),
    meetings: [],
};

const isDbConnected = () => mongoose.connection.readyState === 1;

const login = async (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Please Provide" })
    }

    try {
        if (!isDbConnected()) {
            const user = memoryStore.usersByUsername.get(username);
            if (!user) {
                return res.status(httpStatus.NOT_FOUND).json({ message: "User Not Found" })
            }

            const isPasswordCorrect = await bcrypt.compare(password, user.password)
            if (!isPasswordCorrect) {
                return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid Username or password" })
            }

            const token = crypto.randomBytes(20).toString("hex");
            memoryStore.usernameByToken.delete(user.token);
            user.token = token;
            memoryStore.usernameByToken.set(token, username);
            return res.status(httpStatus.OK).json({ token })
        }

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User Not Found" })
        }


        let isPasswordCorrect = await bcrypt.compare(password, user.password)

        if (isPasswordCorrect) {
            let token = crypto.randomBytes(20).toString("hex");

            user.token = token;
            await user.save();
            return res.status(httpStatus.OK).json({ token: token })
        } else {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid Username or password" })
        }

    } catch (e) {
        return res.status(500).json({ message: `Something went wrong ${e}` })
    }
}


const register = async (req, res) => {
    const { name, username, password } = req.body;


    try {
        if (!isDbConnected()) {
            const existingUser = memoryStore.usersByUsername.get(username);
            if (existingUser) {
                return res.status(httpStatus.FOUND).json({ message: "User already exists" });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            memoryStore.usersByUsername.set(username, {
                name,
                username,
                password: hashedPassword,
                token: null,
            });

            return res.status(httpStatus.CREATED).json({ message: "User Registered" })
        }

        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(httpStatus.FOUND).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name,
            username: username,
            password: hashedPassword
        });

        await newUser.save();

        res.status(httpStatus.CREATED).json({ message: "User Registered" })

    } catch (e) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: `Something went wrong ${e}` })
    }

}


const getUserHistory = async (req, res) => {
    const { token } = req.query;

    try {
        if (!isDbConnected()) {
            const username = memoryStore.usernameByToken.get(token);
            if (!username) {
                return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid token" });
            }
            const meetings = memoryStore.meetings.filter((m) => m.user_id === username);
            return res.json(meetings);
        }

        const user = await User.findOne({ token: token });
        if (!user) {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid token" });
        }
        const meetings = await Meeting.find({ user_id: user.username })
        return res.json(meetings)
    } catch (e) {
        return res.status(500).json({ message: "Something went wrong" })
    }
}

const addToHistory = async (req, res) => {
    const { token, meeting_code } = req.body;

    try {
        if (!isDbConnected()) {
            const username = memoryStore.usernameByToken.get(token);
            if (!username) {
                return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid token" });
            }

            memoryStore.meetings.push({
                user_id: username,
                meetingCode: meeting_code,
                date: new Date(),
            });

            return res.status(httpStatus.CREATED).json({ message: "Added code to history" })
        }

        const user = await User.findOne({ token: token });
        if (!user) {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid token" });
        }

        const newMeeting = new Meeting({
            user_id: user.username,
            meetingCode: meeting_code
        })

        await newMeeting.save();

        return res.status(httpStatus.CREATED).json({ message: "Added code to history" })
    } catch (e) {
        return res.status(500).json({ message: "Something went wrong" })
    }
}


export { login, register, getUserHistory, addToHistory }