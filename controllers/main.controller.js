import { geminiService, scoreService } from "../services/main.service.js";
import AppError from "../utils/AppError.js";
import Lost from "../models/lost.model.js";
import Found from "../models/found.model.js";

export const lost = async (req, res, next) => {
    const { title, description, imageUrl, location } = req.body;

    try {
        if (!title || !description || !location) {
            throw new AppError('All fields are required!', 400);
        }

        // Call gemini for the embeddings
        const result = await geminiService(req);
        // Query database if there is any data present on found collection

        // Save to database
        const lostData = await Lost.create({
            title, description, imageUrl, imageEmbedding: result?.imageEmbedding, textEmbedding: result?.textEmbedding, location
        })

        res.status(200).json({
            success: true,
            message: "Lost data saved successfully!",
            data: lostData
        });
    } catch (error) {
        next(error);
    }
}

export const found = async (req, res, next) => {
    const { title, description, imageUrl, location } = req.body;

    try {
        if (!title || !description || !location) {
            throw new AppError('All fields are required!', 400); // file size error required
        }

        // Call gemini for the embeddings
        const aiResult = await geminiService(req);
        // Query database if there is any data present on found collection
        const lostItems = await Lost.find({
            date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
            location: found.location
        }).limit(50);

        // Save to database
        const foundData = await Found.create({
            title, description, imageUrl, imageEmbedding: aiResult?.imageEmbedding, textEmbedding: aiResult?.textEmbedding, location
        })

        // Get top 3 results
        const result = scoreService({ lostItems, foundData });

        console.log(result)

        res.status(200).json({
            success: true,
            message: "Found data saved successfully!",
            data: foundData
        });
    } catch (error) {
        next(error);
    }
}