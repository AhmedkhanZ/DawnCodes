import express from "express"
import { authMiddleware } from "../middlewares/auth_middleware";
const submissionRouter = express.Router();

submissionRouter.get("/get-all-submissions", authMiddleware, getAllSubmissions)
submissionRouter.get("/get-submissions/:problemId", authMiddleware, getSubmissionsForProblem)
submissionRouter.get("/get-submissions-count/:problemId", authMiddleware, getAllTheSubmissionsForProblem)

// export { submissionRouter };
export default submissionRouter ;