import { GoogleGenAI, Modality } from "@google/genai";
import { PrebuiltVoice } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY is not defined in environment variables");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateSpeech = async (text: string, voice: PrebuiltVoice): Promise<string> => {
  try {
    const internalPrompt = `((Use um tom ALTO entusiasmado e um ritmo normal O idioma é Português do Brasil)) ${text}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: internalPrompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("Nenhum dado de áudio recebido da API.");
    }
    
    return base64Audio;
  } catch (error) {
    console.error("Erro na API Gemini (Audio):", error);
    throw new Error("Falha ao gerar áudio. Verifique o console para mais detalhes.");
  }
};

export const generateImage = async (text: string): Promise<string> => {
  try {
    const imagePrompt = `Aja como um designer gráfico profissional. Sua tarefa é criar uma imagem de anúncio para redes sociais (600x600 pixels) a partir do texto fornecido. Siga estas instruções rigorosamente:
1.  **Analise o texto:** Leia o texto a seguir e identifique: o nome do estabelecimento, a principal frase promocional, o produto/serviço em destaque e o preço.
2.  **Crie o Layout:**
    *   **Título:** Use o nome do estabelecimento como título principal na parte superior da imagem.
    *   **Subtítulo:** Use a frase promocional (ex: "Grande Promoção!") em destaque logo abaixo do título.
    *   **Imagem Principal:** No centro, gere uma imagem fotorrealista e de alta qualidade que represente o produto/serviço principal.
    *   **Preço:** Em um canto inferior ou em uma faixa na parte de baixo, exiba o preço de forma clara e legível.
3.  **Estilo:** O design deve ser limpo, moderno e profissional, com cores vibrantes que chamem a atenção. Todo o texto deve estar em português do Brasil.

O texto para o anúncio é: "${text}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: imagePrompt }],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    throw new Error("Nenhum dado de imagem recebido da API.");

  } catch (error) {
    console.error("Erro na API Gemini (Image):", error);
    throw new Error("Falha ao gerar imagem. Verifique o console para mais detalhes.");
  }
};