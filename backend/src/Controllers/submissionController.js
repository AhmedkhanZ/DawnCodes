import { prismaDb } from "../libs_prismaInstantiation/prismaDb.js";

// get all submission done by the currrent loggedin user.
export const getAllSubmissions = async (req, res) => {
    try {
        const userId = req.user.id;
        const submissions = await prismaDb.submission.findMany({
            where: {
                userId
            }
        })
        return res.status(200).json({
            success: true,
            message: "submissions fetched successfully",
            submissions
        })
    }
    catch (error) {
        console.error("Fetch Submissions Error:", error.message);
        res.status(500).json({ error: "Failed to fetch submissions" });
    }
}

// return all submissions for a particular problem done by current user.
export const getSubmissionsForProblem = async (req, res) => {

    try {
        const userId = req.user.id;
        const problemId = req.params.problemId;
        const submissions = await prismaDb.submission.findMany({
            where: {
                userId, problemId
            }
        })

        return res.status(200).json({
            success: true,
            message: "submissions fetched successfully",
            submissions
        })

    } catch (error) {
        console.error("Fetch Submissions Error:", error.message);
        res.status(500).json({ error: "Failed to fetch submissions" });
    }
}

// count allSubmissions a problem has so far.
export const getAllTheSubmissionsForProblem = async (req, res) => {

    try {
        const problemId = req.params.problemId;
        const submissions = await prismaDb.submission.count({
            where: {
                problemId
            }
        })

        return res.status(200).json({
            success: true,
            message: "submissions fetched successfully",
            submissions
        })
    } catch (error) {
        console.error("Fetch Submissions Error:", error.message);
        res.status(500).json({ error: "Failed to fetch submissions" });
    }
}