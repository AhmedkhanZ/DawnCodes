
import axios from "axios"
import dotenv from "dotenv"
dotenv.config();

// import http from "http";

// const axiosClient = axios.create({
//   timeout: 180000,
//   httpAgent: new http.Agent({ keepAlive: true })
// });

export const getJudge0LanguageId = (Language) => {
    const langMap = {
        "JAVASCRIPT": 63,
        "JAVA": 62,
        "PYTHON": 70,
    }
    return langMap[Language.toUpperCase()];
}

// submitting our currLangTestCases - BatchSubmission
export const submitTestCases = async (currLangTestCasesBatch) => {
    console.log("submitting tc's now............")
    const submissions = currLangTestCasesBatch;
    const { data } = await axios.post(`${process.env.JUDGE0_API_URL}/submissions/batch?base64_encoded=false&wait=false`, { submissions }, {
        headers: {
            "X-Auth-Token": process.env.JUDGE0_AUTH_TOKEN
        }
    })

    // console.log("submission done!")
    console.log("currLangTestCasesBatch is: ", data);
    return data;
}


const stop = (t) => {
    return new Promise((resolve) => {
        const cb = () => { resolve() }
        setTimeout(cb, t * 1000)
    })
}

// continuously ask Judge0-Server untill we get the result.
export const pollOfTokens = async (arrayOfTokens) => {
    while (true) {
        const { data } = await axios.get(`${process.env.JUDGE0_API_URL}/submissions/batch`, {
            params: {
                tokens: arrayOfTokens.join(","),
                base64_encoded: false
            },
            headers: {
                "X-Auth-Token": process.env.JUDGE0_AUTH_TOKEN
            }
        })

        const results = data.submissions; // data.submissions - Array of objects and each object is response for each token.

        const isAllDone = results.every((result) => {
            return result.status.id !== 1 && result.status.id !== 2
        })

        if (isAllDone) { return results }

        await stop(1);
    }

}

export function getJudge0LanguageName(language_id)
{
    const language_Names = {
        74 : "TypeScript",
        63:"JavaScript",
        71:"Python",
        62:"Java"
    }
    return language_Names[language_id] || "Unknown";
}