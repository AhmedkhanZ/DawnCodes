import express from "express"
import { authMiddleware } from "../middlewares/auth_middleware.js";
import { getPlayAllListDetails, getPlayListDetailsById, createPlayList, addProblemToPlaylistById, deletePlayListById, removeProblemFromPlaylistById  } from "../Controllers/playListControllers.js"
const playListRoutes = express.Router();

playListRoutes.get("/getAllPlayListDetails" , authMiddleware , getPlayAllListDetails)

playListRoutes.get("/get-playlist-details/:playlistId" , authMiddleware , getPlayListDetailsById)

playListRoutes.post("/create-playlist" ,authMiddleware ,  createPlayList)



playListRoutes.post('/add-problem/:playlistId' , authMiddleware , addProblemToPlaylistById)

playListRoutes.delete("/delete/:playlistId" , authMiddleware , deletePlayListById)

playListRoutes.delete("/remove-problem/:playlistId" , authMiddleware , removeProblemFromPlaylistById)


export { playListRoutes }