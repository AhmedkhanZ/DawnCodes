import bcrypt from "bcryptjs"
import { prismaDb } from "../libs_prismaInstantiation/prismaDb.js"

// seems to be exported from enums.ts in generated/prisma folder.
import { UserRole } from "@prisma/client/index.js"

import jwt from "jsonwebtoken"
import dotenv from "dotenv"
dotenv.config();

const registerController = async (req, res) => {
    //  Register Algo
    //  take email, pw, username
    // user already exists , if no continue with registration or else throw error
    console.log("req is .....", req);
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
        return res.status(400).json({
            message: "all fields are required"
        })
    }
    try {
        console.log("email is........", email)
        const existingUser = await prismaDb.user.findUnique({
            where: { email }
        })
        if (existingUser) {
            return res.status(400).json({
                message: "user already exists"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prismaDb.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: UserRole.USER
            }
        })

        const token = jwt.sign({ id: newUser.id }, process.env.JWT_SECRET, { expiresIn: "7d" })

        const cookieAge = 1000 * 60 * 60 * 24 * 7;
        res.cookie("jwt", token, {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV !== "development",
            maxAge: cookieAge
        })

        res.status(201).json({
            success: true,
            message: "user created successfully",
            user: {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                role: newUser.role,
                image: newUser.image
            }
        })
    }
    catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({
            error: "Error creating user",
            err: error
        })
    }
}

const loginController = async (req, res) => {
    const { email, password } = req.body;
    try {
        const existingUser = await prismaDb.user.findUnique({
            where: { email }
        })
        if (!existingUser) {
            return res.status(404).json({
                message: "user not found"
            })
        }
        console.log("user found with email ", existingUser.id)
        const isMatch = bcrypt.compare(existingUser.password, password)
        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid credentials"
            })
        }
        console.log("user pw matches")
        const token = jwt.sign({ id: existingUser.id }, process.env.JWT_SECRET, { expiresIn: "7d" })
        console.log("token is: ", token);
        const cookieAge = 1000 * 60 * 60 * 24 * 7; //7Days
        res.cookie("jwt", token, {
            // httpOnly: true,
            // // sameSite:"strict",
            // // sameSite:"lax",
            // secure: process.env.NODE_ENV !== "production",
            secure:false,
            maxAge: cookieAge
        })

        console.log("user token created")
        res.status(200).json({
            success: true,
            message: "user LoggedIn successfully",
            user: {
                id: existingUser.id,
                email: existingUser.email,
                name: existingUser.name,
                role: existingUser.role,
                image: existingUser.image,
                token: token
            }
        })

    } catch (error) {
        return res.status(500).json({
            message: "error logging in user",
            err: error
        })
    }
}

const logoutController = (req, res) => {
    try {
        res.clearCookie("jwt", {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV !== "development"
        })
        console.log("cookies cleared!!")
        res.status(200).json({
            success: true,
            message: "user loggedOut successfully"
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "error in user logout",
            err: error
        })
    }
}

const checkController = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: "user authenticated successfully",
            user: req.user
        })
    }
    catch (error) {
        console.error("Error checking user: ", error)
        res.status(500).json({
            success: false,
            message: "Error checking user "
        })
    }
}

export { registerController, loginController, logoutController, checkController };