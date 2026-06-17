import express from 'express';
import {getResponseController} from '../controllers/ai.controller.js'

const Router = express.Router();

// Route ko controller function assign kar diya
Router.post('/get-response', getResponseController );

export default Router;