
import { getJudge0LanguageId, submitTestCases, pollOfTokens } from "../libs_prismaInstantiation/judge0.js"
import dotenv from "dotenv"
dotenv.config();
import { prismaDb } from "../libs_prismaInstantiation/prismaDb.js"

export const createProblem = async (req, res) => {
    //get all data from the req.body
    // check user role once again
    // Loop through each reference soln for all diff-Languages
    const { title, description, difficulty, tags, example, Constraints, testcases, codeSnippet, referenceSolution } = req.body;

    const user = req.user;

    const existingUser = await prismaDb.user.findUnique({
        where: { email: user.email }
    })

    if (!existingUser || existingUser.role !== "ADMIN") {
        return res.status(403).json({
            success: false,
            message: "Access Denied"
        })
    }
    console.log("access granted!!")
    try {
        for (const [language, codeSolution] of Object.entries(referenceSolution)) {
            // console.log("lang is: ",language);
            const langId = getJudge0LanguageId(language);

            if (!langId) {
                return res.status(400).json({
                    error: `Language ${language} is not supported`
                })
            }
            //    console.log("lang supported")
            // Created/Prepared TestCases
            const currLangTestCasesBatch = testcases.map(({ input, output }) => {
                let newObj;
                newObj = {
                    source_code: codeSolution,
                    language_id: langId,
                    stdin: input,
                    expected_output: output
                }
                return newObj;
            })
            console.log("tc's are: creation done", currLangTestCasesBatch)

            // Now submit those testcases and it returns array-of-objects of token_value pairs.
            const batchTokens = await submitTestCases(currLangTestCasesBatch)
            // console.log("array of token-value pairs: ",submissionTokens)

            // Now extract tokens from the array-of-objects of token_value pairs.
            const tokens = batchTokens.map((elem) => elem.token)
            console.log("array of tokens are: ", tokens);

            const results = await pollOfTokens(tokens)
            console.log("results are: ", results);

            for (let i = 0; i < results.length; i++) {
                const result = results[i]
                console.log(result)
                if (result.status.id !== 3) {
                    return res.status(400).json({
                        error: `TestCase ${i + 1} failed for language ${language}`,
                        broke: `loop broke at ${i}`
                    })
                }
            }

        }

        console.log("loop execution done sucessfuly")

        const newProblem = await prismaDb.Problem.create({
            data:
            {
                title, description, difficulty, tags, example, Constraints, testcases, codeSnippet, referenceSolution, userId: req.user.id
            }
        })

        console.log("problem created and added to db. ", newProblem)

        return res.status(201).json({
            sucess: true,
            message: "Problem Created and added to DB Successfully",
            problem: newProblem
        });
    }
    catch (error) {
        return res.status(500).json({ sucess: false, error: error.message });
    }

}

export const getAllProblems = async (req, res) => {
    try {
        const problems = await prismaDb.Problem.findMany();
        if (!problems) {
            return res.status(404).json({
                sucess: false,
                error: "No problems Found"
            })
        }
        console.log("All Problems Fetching Done!")
        return res.status(200).json({
            sucess: true,
            message: "Problems Fetched Successfully",
            problems
        })
    } catch (error) {
        return res.status(500).json({ sucess: false, error: `error while fetching is: ${error.message} ` });
    }
}

export const getProblemById = async (req, res) => {
    const { id } = req.params;

    try {

        const problemId = Number(id);

        if (!Number.isInteger(problemId) || problemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid problem ID"
            });
        }

        const problem = await prismaDb.Problem.findUnique({
            where: {
                id: problemId
            }
        })

        if (!problem) {
            return res.status(404).json({
                sucess: false,
                error: "Problem not Found"
            })
        }
        console.log("Problem found with Problem-ID")
        return res.status(200).json({
            sucess: true,
            message: "Problems Fetched Successfully",
            problem
        })

    } catch (error) {
        return res.status(500).json({ sucess: false, error: `error while fetching is: ${error.message} ` });
    }
}

export const updateProblem = async (req, res) => {
    // Prisma's update() updates only the fields you include in data, regardless of whether your HTTP method is PUT or PATCH.
    const { id } = req.params;
    const { title, description, difficulty, tags, example, Constraints, testcases, codeSnippet, referenceSolution } = req.body

    const user = req.user;

    try {
        const existingUser = await prismaDb.user.findUnique({
            where: { email: user.email }
        })

        const problemId = id;
        // const problemId = Number(id);
        // console.log(problemId)
        // if (!Number.isInteger(problemId) || problemId <= 0) {
        //     return res.status(400).json({
        //         success: false,
        //         message: "Invalid problem ID"
        //     });
        // }

        if (!existingUser || existingUser.role !== "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Access Denied"
            })
        }

        if (!testcases || !Array.isArray(testcases) || testcases.length == 0) {
            return res.status(400).json({ sucess: false, messsage: " testcases not included" });
        }

        if (!referenceSolution || typeof referenceSolution !== "object" || Array.isArray(referenceSolution) || Object.keys(referenceSolution).length == 0) {
            return res.status(400).json({ sucess: false, messsage: " referenceSolution not included" });
        }

        for (const [language, codeSolution] of Object.entries(referenceSolution)) {

            const langId = getJudge0LanguageId(language);

            if (!langId) {
                return res.status(400).json({
                    error: `Language ${language} is not supported`
                })
            }
            // Created/Prepared TestCases
            const currLangTestCases = testcases.map(({ input, output }) => {
                let newObj;
                newObj = {
                    source_code: codeSolution,
                    language_id: langId,
                    stdin: input,
                    expected_output: output
                }
                // }
                return newObj;

            })
            console.log("tc's are: creation done", currLangTestCases)

            // Now submit those testcases and it returns array-of-objects of token_value pairs.
            const submissionTokens = await submitTestCases(currLangTestCases)
            console.log("array of token-value pairs: ", submissionTokens)

            // Now extract tokens from the array-of-objects of token_value pairs.
            const tokens = submissionTokens.map((elem) => elem.token)
            console.log("array of tokens are: ", tokens);

            const results = await pollOfTokens(tokens)
            console.log("results are: ", results);

            for (let i = 0; i < results.length; i++) {
                const result = results[i]
                console.log(result)
                if (result.status.id !== 3) {
                    return res.status(400).json({
                        error: `TestCase ${i + 1} failed for language ${language}`
                    })
                }
            }

        }

        let userData = { title, description, difficulty, tags, example, Constraints, testcases, codeSnippet, referenceSolution };
        const updatedData = {}
        for (const [key, value] of Object.entries(userData)) {
            if (value == null) // ---->> This is a special behaviour of loose equality (==).
            {
                // value === null || value === undefined - strict check
                //- Ignore[].
                // - Ignore { }.
                // "" - allowed
                // Allow 0.
                // - Allow false.
                continue;
            }

            // validating empty objects and arrays.
            if (
                // (Array.isArray(value) || typeof value === "object") &&
                (typeof value === "object") &&
                Object.keys(value).length === 0
            ) {
                continue;
            }

            updatedData[key] = value;
        }
        console.log("updated Data created and now updating in DB...........")
        const updatedProblem = await prismaDb.Problem.update({
            where: {
                id: problemId
            },
            data: updatedData
        });
        console.log("Updation Done!")
        return res.status(200).json({
            sucess: true,
            message: "Problem updated to DB Successfully",
            updatedProblem
        });
    } catch (error) {
        return res.status(500).json({ sucess: false, message: "error while udpating problem", error: error.message });
    }

}

export const deleteProblem = async (req, res) => {
    const { id } = req.params;
    try {
        const problemId = Number(id);
        console.log(problemId)
        if (!Number.isInteger(problemId) || problemId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid problem ID"
            });
        }

        // const problem = await prismaDb.Problem.findUnique({ where: { problemId } })
        // if (!problem) {
        //     return res.status(404).json({ success: false, message: "requested problem not found" })
        // }
        // console.log("problem existed")

        await prismaDb.Problem.delete({ where: { id: problemId } })

        res.status(200).json({
            success: true,
            message: "Problem Deletion Successfully!"
        })

    } catch (error) {
        console.log("error is: ", error)
        res.status(500).json({
            success: false,
            message: "Error while deleting the problem"
        })
    }
}

export const getAllProblemsSolvedByUser = async (req, res) => {
    try {
        const problems = await db.problem.findMany({
            where: {
                solvedBy: {// The nesting is important because userId belongs to ProblemSolved, not directly to Problem.
                    some: {
                        userId: req.user.id
                    }
                }
            },
            include: {
                solvedBy: {
                    where: {
                        userId: req.user.id
                    }
                }
            }
        })

        res.status(200).json({
            success: true,
            message: "Problems fetched successfully",
            problems
        })

    }
    catch (error) {
        console.error("Error fetching problems :", error.message);
        res.status(500).json({ error: "Failed to fetch problems" })
    }
}