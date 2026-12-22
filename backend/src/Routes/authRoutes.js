import express from "express"
import { checkController, logoutController, loginController, registerController} from "../Controllers/authController.js"
import { authMiddleware } from "../middlewares/auth_middleware.js"

// Router helps in groups multiple related routes in one place
const authRoutes = express.Router();

authRoutes.post("/register",registerController)
authRoutes.post("/login",loginController)
authRoutes.post("/logout",authMiddleware, logoutController)
authRoutes.get("/check",authMiddleware, checkController)

export { authRoutes };