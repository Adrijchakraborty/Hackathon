import express from "express"
import dotenv from "dotenv"
import mongoose from "mongoose";

import mainRouter from "./routes/main.router.js"
import errorHandler from "./utils/ErrorHandler.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// connect to mongodb
await mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log('Connected to database');
})
.catch((err) => {
    console.log(err.message || err || "Didn't connected to database");
})

// middlewares
app.use(express.json());
app.use('/api', mainRouter);

app.use(errorHandler);

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`)
})