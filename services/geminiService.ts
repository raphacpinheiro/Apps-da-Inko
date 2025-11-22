import { GoogleGenAI } from "@google/genai";
import { Panel, Page, AIActionType } from "../types";

const STORAGE_KEY = 'inko_ai_api_key';

export const getStoredApiKey = (): string | null => {
  return localStorage.getItem(STORAGE_KEY);
};

export const setStoredApiKey = (key: string) => {
  localStorage.setItem(STORAGE_KEY, key);
};

const getAiClient = () => {
  const apiKey = getStoredApiKey();
  if (!apiKey) {
    console.warn("API Key não encontrada no localStorage.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generatePanelContent = async (
  action: AIActionType,
  currentPanel: Panel,
  contextPages: Page[]
): Promise<string> => {
  const ai = getAiClient();
  
  if (!ai) {
    throw new Error("API_KEY_MISSING");
  }

  // Flatten context for the model
  const previousContext = contextPages
    .map((p) => 
      `Página ${p.pageNumber} (${p.title || 'Sem Título'}):\n` + 
      p.panels.map(pn => `- Quadro: ${pn.description} | Diálogo: ${pn.dialogue}`).join('\n')
    )
    .join('\n\n');

  let prompt = "";

  switch (action) {
    case AIActionType.SUGGEST_DIALOGUE:
      prompt = `Você é um escritor profissional de histórias em quadrinhos. 
      Contexto até agora:
      ${previousContext}
      
      Descrição do Quadro Atual: ${currentPanel.description}
      
      Tarefa: Escreva um diálogo natural e envolvente para este quadro com base na descrição e no contexto. Formate como 'PERSONAGEM: Fala'. Responda apenas com o diálogo em Português.`;
      break;
    case AIActionType.DESCRIBE_SCENE:
      prompt = `Você é um artista/roteirista profissional de quadrinhos.
      Contexto até agora:
      ${previousContext}
      
      Diálogo Atual: ${currentPanel.dialogue}
      
      Tarefa: Escreva uma descrição visual vívida e concisa para este quadro (ângulo da câmera, ação, iluminação) que corresponda ao diálogo. Responda apenas com a descrição em Português.`;
      break;
    case AIActionType.FIX_GRAMMAR:
      prompt = `Corrija a gramática e melhore o fluxo do seguinte texto, mantendo o estilo de roteiro de quadrinhos (responda em Português):
      "${currentPanel.description} ${currentPanel.dialogue}"
      
      Saída apenas do texto corrigido.`;
      break;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (error.message?.includes('API key')) {
        throw new Error("API_KEY_INVALID");
    }
    throw error;
  }
};