
import { submitTestCases, pollOfTokens, getJudge0LanguageName } from "../libs_prismaInstantiation/judge0.js"
import { prismaDb } from "../libs_prismaInstantiation/prismaDb.js";


export const codeExecutor = async (req, res) => {
    const { source_code, language_id, stdin, expected_outputs, problemId } = req.body;

    const userId = req.user.id;

    try {
        // 1.Validate testcases and expected_output length.
        if (!Array.isArray(stdin) || stdin.length == 0 || !Array.isArray(expected_outputs) || expected_outputs.length !== stdin.length) {
            return res.status(400).json({
                error: "Invalid or Missing testcases"
            })
        }

        // 2.Prepare testcasesBatch for batchSubmission - Batch(Array of Objects) = Array of prepared testcases.
        const testcasesBatch = stdin.map((input) => ({
            source_code,
            language_id,
            stdin: input
        }))

        console.log(testcasesBatch);
        // 3.Submit the prepared Batch
        const currBatchTokens = await submitTestCases(testcasesBatch);

        const tokenValues = currBatchTokens.map((elem) => elem.token)

        // 4. Get the result for each token by submitting currBatchTokens
        const tokensResults = await pollOfTokens(tokenValues)
        console.log(tokensResults, "---------------")


        let allPassed = true;

        // detailedResults - means each and every testcase are transformed and stored in detailedResults.
        const detailedResults = tokensResults.map((result, i) => {
            const stdout = result.stdout?.trim();
            const expected_output = expected_outputs[i]?.trim();
            const passed = (stdout === expected_output);


            if (!passed) { allPassed = false; }


            // console.log(`Testcase  ##${i + 1}--------`)
            // console.log(`Input/stdin  ${stdin[i]}--------`)
            // console.log(`ExpectedOutput/stdout  ${expected_output}--------`)
            // console.log(`Actual Output  ${stdout}--------`)

            // console.log(`TestCasePassed : ${passed}\n`)
            return {
                testCase: (i + 1),
                passed,
                stdout,
                expected: expected_output,
                stderr: result.stderr || null,
                compileOutput: result.compile_output,
                status: result.status.description,
                memory: result.memory ? `${result.memory} KB` : undefined,
                time: result.time ? `${result.time} s` : undefined
            }
        })
        console.log("detailedResults: ", detailedResults)

        // submittedCode - Creating a format & storing submission/submittedCode in DB.
        const submittedCodeSubmission = await prismaDb.submission.create({
            data: {
                userId,
                problemId,
                sourceCode: source_code,
                language: getJudge0LanguageName(language_id),
                stdin: stdin.join("\n"),
                stdout: JSON.stringify(detailedResults.map((r) => r.stdout)),
                stderr: detailedResults.some((r) => r.stderr) ? JSON.stringify(detailedResults.map((r) => r.stderr)) : null,
                compileOutput: detailedResults.some((r) => r.compileOutput) ? JSON.stringify(detailedResults.map((r) => r.compileOutput)) : null,
                status: allPassed ? "Accepted" : "Wrong_Answer",
                memory: detailedResults.some((r) => r.memory) ? JSON.stringify(detailedResults.map((r) => r.memory)) : null,
                time: detailedResults.some((r) => r.time) ? JSON.stringify(detailedResults.map((r) => r.time)) : null
            }
        })
        console.log("submitted code added in DB Successfully!")

        // Note:- above is for Submission-Table and below code is for ProblemSolved-Table
        // If ( allPassed == true ) then mark problem as solved by the current user.
        
        if (allPassed) 
        {
            await prismaDb.ProblemSolved.upsert({
                where: {
                    userId_problemId: {
                        userId, problemId
                    }
                },
                update: {},
                create: {  // create works only if the required entry is not present in problemSolved - table
                    userId, problemId
                }
            })
            console.log("all testcases passed and added in DB Successfully!")
        }

        // Save Individual testcases result using detailedResults.
        // Instead of calling create() multiple times, you can insert multiple records using createMany().
        //     const result = await prisma.modelName.createMany({
        // data: [ Array-of-Objects - each object is a row/tuple
        //     { field1: value1, field2: value2 }, 
        //     { field1: value1, field2: value2 },
        // ]
        // });

        const testCaseResults = detailedResults.map((result) => ({
            submissionId: submittedCodeSubmission.id, //submittedCodeSubmission
            testCase: result.testCase,
            passed: result.passed,
            stdout: result.stdout,
            expected: result.expected,
            stderr: result.stderr,
            compileOutput: result.compileOutput,
            status: result.status,
            memory: result.memory,
            time: result.time
        }))


        await prismaDb.testCaseResult.createMany({
            data: testCaseResults
        })
        console.log("all testcases added in DB Successfully!")

        const submissionWithTestCase = await prismaDb.submission.findUnique({
            where: {
                id: submittedCodeSubmission.id,
            },
            include: {
                testCases: true
            }
        })
        console.log("submissionWithTestCase fetched successfully!")

        return res.status(200).json({
            success: true,
            message: "Code Executed Successfully!",
            submission: submissionWithTestCase
        })


    }
    catch (error) 
    {
 return res.status(500).json({
            success: true,
            message: `error is: ${error.message}`
        })
    }



}