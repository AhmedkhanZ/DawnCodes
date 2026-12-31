import express from "express"
import { authMiddleware } from "../middlewares/auth_middleware.js";
import { codeExecutor } from "../Controllers/codeExecutionControllers.js"

const codeExecutionRoutes = express.Router();

codeExecutionRoutes.post("/",authMiddleware,codeExecutor)


export default codeExecutionRoutes ;