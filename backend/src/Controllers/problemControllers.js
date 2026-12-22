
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
            const currLangTestCases = testcases.map(({ input, output }) => {
                // if (langId === 63) {
                //     return {
                //         language_id: langId,
                //         stdin: input,
                //         expected_output: output,
                //         files: [
                //             {
                //                 name: "script.js",
                //                 content: codeSolution
                //             }
                //         ]
                //     };
                // }

                // return {
                //     source_code: codeSolution,
                //     language_id: langId,
                //     stdin: input,
                //     expected_output: output
                // };
                let newObj;
                // if (langId == 63) {
                //     newObj = {
                //         language_id: langId,
                //         stdin: input,
                //         expected_output: output,
                //         files: [
                //             {
                //                 name: "script.js",
                //                 content: codeSolution
                //             }
                //         ]
                //     }

                // }
                // else {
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
            const  submissionTokens  = await submitTestCases(currLangTestCases)
            // console.log("array of token-value pairs: ",submissionTokens)

            // Now extract tokens from the array-of-objects of token_value pairs.
            const tokens = submissionTokens.map((elem) => elem.token)
            console.log("array of tokens are: ",tokens);

            const results = await pollOfTokens(tokens)
            console.log("results are: ",results);

            for (let i = 0; i < results.length; i++) {
                const result = results[i]
                console.log(result)
                if (result.status.id !== 3) {
                    return res.status(400).json({
                        error: `TestCase ${i + 1} failed for language ${language}`,
                        broke:`loop broke at ${i}`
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
        console.log("problem created and added to db.")
        return res.status(201).json({
            sucess: true,
            message: "Message Created Successfully",
            problem: newProblem,
        });
    }
    catch (error) {
        return res.status(500).json({ sucess: false, error: error.message });
    }

}

export const getAllProblems = async (req, res) => {

}

export const getProblemById = async (req, res) => {

}

export const updateProblem = async (req, res) => {

}

export const deleteProblem = async (req, res) => {

}

export const getAllProblemsSolvedByUser = async (req, res) => {

}