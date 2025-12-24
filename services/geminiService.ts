import { GoogleGenAI } from "@google/genai";
import { ModelType, LightingStyle, ScenarioType } from "../types";

const cleanBase64 = (data: string): string => data.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
const getMimeType = (data: string): string => {
  const match = data.match(/^data:(image\/[a-zA-Z+]+);base64,/);
  return match ? match[1] : 'image/jpeg';
};

const scenarioMap: Record<string, string> = {
  [ScenarioType.MODERN_STUDIO]: 'luxury dark fashion studio with professional lighting gear',
  [ScenarioType.CHRISTMAS_DELUXE]: 'elegant Christmas background with pine branches, gold ornaments, and luxury fairy lights',
  [ScenarioType.FASHION_BOUTIQUE]: 'high-end minimalist fashion boutique interior with marble floors',
  [ScenarioType.URBAN_STREET]: 'modern night street with bokeh city lights and wet asphalt reflections'
};

const lightingMap: Record<LightingStyle, string> = {
  [LightingStyle.VOGUE_SOFT]: 'soft editorial fashion lighting, magazine style',
  [LightingStyle.GOLDEN_HOUR]: 'warm sunset golden hour glow',
  [LightingStyle.DRAMATIC_CONTRAST]: 'dramatic high-contrast studio lighting',
  [LightingStyle.CYBER_GLITCH]: 'vibrant cinematic neon lighting with atmospheric haze',
  [LightingStyle.LUXURY_WARM]: 'warm sophisticated ambient lighting'
};

export const generateStudioImage = async (
  apiKey: string,
  productImageBase64: string,
  modelType: ModelType,
  brandText: string,
  lightingStyle: LightingStyle,
  scenario: ScenarioType,
  customScenarioPrompt: string,
  customModelImageBase64?: string | null
): Promise<string> => {
  if (!apiKey) throw new Error("API Key é obrigatória.");
  
  const ai = new GoogleGenAI({ apiKey: apiKey });
  
  try {
    const model = 'gemini-2.5-flash-image'; 
    
    // Define o cenário: se for CUSTOM usa o texto do usuário, senão usa o mapa
    const sceneDesc = scenario === ScenarioType.CUSTOM 
      ? customScenarioPrompt 
      : scenarioMap[scenario];

    const lightDesc = lightingMap[lightingStyle];
    
    const neonStyle = `a realistic glowing neon sign on the wall reading "${brandText}" with volumetric lighting effects and soft colored glow spreading onto the environment`;

    const parts: any[] = [{
      inlineData: {
        mimeType: getMimeType(productImageBase64),
        data: cleanBase64(productImageBase64),
      },
    }];

    let prompt = "";
    if (modelType === ModelType.CUSTOM && customModelImageBase64) {
      parts.push({
        inlineData: {
          mimeType: getMimeType(customModelImageBase64),
          data: cleanBase64(customModelImageBase64),
        },
      });
      prompt = `PROFESSIONAL FASHION EDITORIAL: Apply the clothing from Image 1 onto the person from Image 2. 
        SETTING: ${sceneDesc}. 
        LIGHTING: ${lightDesc}. 
        ADDITIONAL ELEMENTS: ${neonStyle} in background.
        Maintain the person's exact face and hair. High quality, photorealistic, 8k, sharp focus.`;
    } else {
      const modelGender = modelType === ModelType.MAN ? 'male' : modelType === ModelType.WOMAN ? 'female' : 'professional fashion';
      prompt = `PROFESSIONAL FASHION PHOTOGRAPHY: A ${modelGender} model wearing the clothing from the image. 
        SETTING: ${sceneDesc}. 
        LIGHTING: ${lightDesc}. 
        ADDITIONAL ELEMENTS: ${neonStyle} in background.
        High quality, photorealistic, cinematic depth of field, sharp textures.`;
    }

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: parts },
      config: {
        imageConfig: { aspectRatio: "3:4" }
      }
    });

    const candidate = response.candidates?.[0];
    if (!candidate) throw new Error("A IA não respondeu.");
    
    for (const part of candidate.content.parts) {
      if (part.inlineData?.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Nenhuma imagem gerada.");
  } catch (error: any) {
    throw new Error(error.message || "Falha na conexão com a IA.");
  }
};

export const generateStudioVideo = async (
  apiKey: string,
  imageBase64: string,
  brandText: string
): Promise<string> => {
  if (!apiKey) throw new Error("API Key é obrigatória.");
  const ai = new GoogleGenAI({ apiKey: apiKey });
  
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `Fashion cinematic video, model posing, neon "${brandText}" sign glowing, slow motion.`,
      image: {
        imageBytes: cleanBase64(imageBase64),
        mimeType: getMimeType(imageBase64),
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '9:16'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 8000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const response = await fetch(`${downloadLink}&key=${apiKey}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error: any) {
    throw new Error("O vídeo requer uma conta com Billing ativo.");
  }
};