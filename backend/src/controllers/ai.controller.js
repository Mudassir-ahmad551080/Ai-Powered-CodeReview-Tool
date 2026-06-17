
import { generateCodeReview } from "../services/ai.service.js";

export const getResponseController = async (req, res) => {
  try {
    const { prompt } = req.body; // Request body se prompt nikala

    // 1. Validation check
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // 2. Service ko call kiya aur response wait kiya
    const aiResult = await generateCodeReview(prompt);

    // 3. Client ko successfully data send kar diya
    return res.status(200).json({ 
      success: true, 
      data: aiResult 
    });

  } catch (error) {
    console.error("Error in AI Controller:", error);
    return res.status(500).json({ 
      error: 'Internal Server Error', 
      message: error.message 
    });
  }
};