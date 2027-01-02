import express from "express"
import { authMiddleware } from "../middlewares/auth_middleware.js";
import {getAllSubmissions, getSubmissionsForProblem, getAllTheSubmissionsForProblem} from "../Controllers/submissionController.js"

const submissionRoutes = express.Router();



submissionRoutes.get("/get-all-submissions", authMiddleware, getAllSubmissions)
submissionRoutes.get("/get-submissions/:problemId", authMiddleware, getSubmissionsForProblem)
submissionRoutes.get("/get-submissions-count/:problemId", authMiddleware, getAllTheSubmissionsForProblem)

export { submissionRoutes };
// export default submissionRoutes ;