import { GoogleGenAI } from "@google/genai";
import { AspectRatio, Resolution } from "../types";

/**
 * Manages the connection and video generation request to the Gemini API (Veo model).
 */
export const generateVideo = async (
  prompt: string,
  aspectRatio: AspectRatio,
  resolution: Resolution,
  onStatusUpdate: (status: string) => void
): Promise<string> => {
  
  // 1. Ensure API Key is selected (Veo requirement)
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      onStatusUpdate("Waiting for API key selection...");
      await window.aistudio.openSelectKey();
    }
  }

  // 2. Initialize Client with the key from process.env (injected after selection)
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  onStatusUpdate("Initializing video generation model...");

  try {
    // 3. Start the video generation operation
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview', // Using the fast preview model for better interactivity
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: resolution, 
        aspectRatio: aspectRatio,
      }
    });

    onStatusUpdate("Dreaming up your video... This may take a minute.");

    // 4. Poll for completion
    while (!operation.done) {
      // Veo generation takes time. Poll every 10 seconds as per guidelines.
      await new Promise(resolve => setTimeout(resolve, 10000));
      
      onStatusUpdate("Rendering frames... still working...");
      
      // Refresh operation status
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    onStatusUpdate("Finalizing video...");

    // 5. Extract video URI
    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;

    if (!videoUri) {
      throw new Error("Video generation completed but no URI was returned.");
    }

    // 6. Fetch the actual video blob
    // IMPORTANT: We must append the API key to the download link as per documentation
    const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    
    if (!response.ok) {
      throw new Error(`Failed to download video: ${response.statusText}`);
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);

  } catch (error: any) {
    console.error("Video Generation Error:", error);
    if (error.message?.includes("Requested entity was not found")) {
        // This specific error often means the API key selection state is stale or invalid project.
        // We prompt the user to re-select.
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
        }
        throw new Error("Session expired or invalid project. Please try again with a valid paid project key.");
    }
    throw new Error(error.message || "An unexpected error occurred while generating the video.");
  }
};