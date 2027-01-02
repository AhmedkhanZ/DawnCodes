import express from "express"
import dotenv from "dotenv"
import { authRoutes } from "./Routes/authRoutes.js";
import problemRoutes  from "./Routes/problemRoutes.js"
import  codeExecutionRoutes  from "./Routes/codeExecutionRoutes.js"
import  { submissionRoutes }   from "./Routes/submissionRoutes.js"
import { playListRoutes  } from "./Routes/playListRoutes.js";   
import cookieParser  from "cookie-parser"
import axios from "axios";

const app = express();
dotenv.config();
const port = process.env.PORT || 3000;
app.use(express.json())
app.use(cookieParser())

app.get("/get",async (req, res) => {
    // const {data} = await axios.get(`${process.env.JUDGE0_API_URL}/languages`)
    const {data} = await axios.get(`${process.env.JUDGE0_API_URL}/languages`)
    res.send(data)
})

app.use("/api/v1/userAuth", authRoutes);
app.use("/api/v1/problems", problemRoutes);
app.use("/api/v1/code-execute", codeExecutionRoutes);
app.use("/api/v1/submission", submissionRoutes);
app.use("/api/v1/playlist", playListRoutes);

app.listen(port, async () =>{
    console.log(`server is running on port ${port}`);
})

