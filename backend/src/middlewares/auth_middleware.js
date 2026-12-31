import jwt from "jsonwebtoken"
import dotenv from "dotenv"
dotenv.config();
import { prismaDb } from "../libs_prismaInstantiation/prismaDb.js"

export const authMiddleware = async (req, res, next) => {

    const token = req.cookies.jwt;
    console.log("token is: ", token)
    try {
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "user not authenticated - No token provided by the user"
            })
        }

        let decodedPayload;

        try {
            decodedPayload = jwt.verify(token, process.env.JWT_SECRET);
        }
        catch (error) {
            console.log("jwt verification failed!!")
            return res.status(401).json({
                success: false,
                message: "Unauthorized - Invalid token "
            })
        }

        const user = await prismaDb.user.findUnique({
            where: { id: decodedPayload.id },
            select: {
                id: true,
                image: true,
                name: true,
                email: true,
                role: true
            }
        })

        if (!user) {
            console.log("not able to find user from decodePayload.id");
            return res.status(404).json({
                success: false,
                message: "user not found "
            })
        }

        req.user = user;
        next();

    }
    catch (error) {
        console.error("Error authenticating user ")
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }

}

export const checkAdmin = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const user = await prismaDb.user.findUnique({
            where: {
                id: userId
            },
            select: {
                role: true
            }
        })

        if (!user || user.role !== "ADMIN") {
            console.log("user is: ", user)
            return res.status(403).json({
                message: "Access denied - Admins only"
            })
        }
        console.log("admin access granted", user)
        next();
    }
    catch (error) {
        console.log("Error checking admin role")
        return res.status(500).json({
            message: "Error checking admin role"
        })
    }

}

// export default authMiddleware
// export { authMiddleware, checkAdmin}