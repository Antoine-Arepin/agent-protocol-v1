import { GoogleGenAI, FunctionDeclaration, Type, Tool } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

// Tool Definitions
const searchTool: FunctionDeclaration = {
  name: "search_documentation",
  description: "Search the internal knowledge base or documentation for specific queries.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "The search query string.",
      },
    },
    required: ["query"],
  },
};

const healthTool: FunctionDeclaration = {
  name: "check_system_health",
  description: "Check the current operational status of the agent subsystem.",
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

const tools: Tool[] = [{
  functionDeclarations: [searchTool, healthTool]
}];

// Initialize Client
// NOTE: We assume process.env.API_KEY is available as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export class AgentService {
  private chatSession: any;

  constructor() {
    this.startNewSession();
  }

  startNewSession() {
    this.chatSession = ai.chats.create({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: tools,
        temperature: 0.7,
      },
    });
  }

  async sendMessage(
    message: string, 
    onLog: (type: 'info' | 'tool' | 'success', msg: string, details?: string) => void
  ): Promise<string> {
    try {
      onLog('info', 'Processing user input...', message);

      let result = await this.chatSession.sendMessage({ message });
      
      // Handle potential function calls loop
      // Gemini 2.5 Flash often handles the loop internally if we just send the tool response back
      // But we need to detect the call to log it for the UI
      
      while (true) {
        const toolCalls = result.candidates?.[0]?.content?.parts?.filter((p: any) => p.functionCall);
        
        if (!toolCalls || toolCalls.length === 0) {
          break; // No tools called, we have the text response
        }

        // Process each tool call
        const functionResponses = [];
        
        for (const part of toolCalls) {
          const call = part.functionCall;
          onLog('tool', `Executing Tool: ${call.name}`, JSON.stringify(call.args));
          
          let responseContent = {};

          // MOCK TOOL EXECUTION LOGIC
          if (call.name === "search_documentation") {
            await new Promise(r => setTimeout(r, 800)); // Simulate latency
            responseContent = { 
              results: [
                { title: "Architecture Doc", snippet: "The agent uses a centralized Orchestrator..." },
                { title: "API Spec", snippet: "POST /api/agent accepts JSON payloads..." }
              ] 
            };
          } else if (call.name === "check_system_health") {
            await new Promise(r => setTimeout(r, 500));
            responseContent = { status: "OK", uptime: "420s", load: "0.12" };
          } else {
            responseContent = { error: "Tool not found" };
          }

          functionResponses.push({
            id: call.id,
            name: call.name,
            response: { result: responseContent }
          });
        }

        // Send tool output back to model
        onLog('info', 'Feeding tool outputs back to Orchestrator...');
        result = await this.chatSession.sendMessage({
          content: { 
            role: 'tool',
            parts: functionResponses.map(fr => ({
              functionResponse: fr
            }))
          }
        });
      }

      // Extract final text
      const responseText = result.text || "I processed that, but produced no text output.";
      onLog('success', 'Response generated', responseText.substring(0, 50) + "...");
      return responseText;

    } catch (error) {
      console.error("Agent Error:", error);
      throw error;
    }
  }
}

export const agentService = new AgentService();