/**
 * AI Service
 * Integrates with LM Studio, Ollama, and OpenAI for utility analysis
 */

import axios from 'axios';
import OpenAI from 'openai';
import * as settingsService from './settingsService';

export interface AIProvider {
  name: 'lmstudio' | 'ollama' | 'openai';
  enabled: boolean;
}

export interface UtilityAnalysisRequest {
  utilityType: string;
  data: Array<{
    date: string;
    usage?: number;
    cost: number;
    usageUnit?: string;
  }>;
  provider?: 'lmstudio' | 'ollama' | 'openai';
}

export interface UtilityAnalysisResponse {
  provider: string;
  analysis: string;
  insights: string[];
  recommendations: string[];
}

class AIService {
  private lmStudioUrl: string;
  private ollamaUrl: string;
  private openaiClient: OpenAI | null = null;

  constructor() {
    // Default URLs (will be overridden by settings)
    this.lmStudioUrl = process.env.LM_STUDIO_URL || 'http://host.docker.internal:1234/v1';
    this.ollamaUrl = process.env.OLLAMA_URL || 'http://host.docker.internal:11434';
    
    // OpenAI setup (will be overridden by settings)
    if (process.env.OPENAI_API_KEY) {
      this.openaiClient = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }
  }

  /**
   * Load settings and update configuration
   */
  private async loadSettings() {
    try {
      const llmSettings = await settingsService.getLLMSettings();
      
      // Update endpoints from settings
      this.lmStudioUrl = llmSettings.lmstudio?.endpoint || this.lmStudioUrl;
      this.ollamaUrl = llmSettings.ollama?.endpoint || this.ollamaUrl;
      
      // Update OpenAI client if API key is set
      if (llmSettings.openai?.apiKey) {
        this.openaiClient = new OpenAI({
          apiKey: llmSettings.openai.apiKey,
        });
      }
      
      return llmSettings;
    } catch (error) {
      console.warn('Could not load LLM settings, using defaults');
      return null;
    }
  }

  /**
   * Analyze utility data using the specified AI provider
   */
  async analyzeUtility(request: UtilityAnalysisRequest): Promise<UtilityAnalysisResponse> {
    const provider = request.provider || 'ollama'; // Default to Ollama
    
    const prompt = this.buildUtilityPrompt(request);

    try {
      switch (provider) {
        case 'lmstudio':
          return await this.analyzeLMStudio(prompt);
        case 'ollama':
          return await this.analyzeOllama(prompt);
        case 'openai':
          return await this.analyzeOpenAI(prompt);
        default:
          throw new Error(`Unknown provider: ${provider}`);
      }
    } catch (error: any) {
      console.error(`AI Analysis error (${provider}):`, error.message);
      
      // Try fallback providers
      if (provider !== 'ollama') {
        try {
          console.log('Trying Ollama as fallback...');
          return await this.analyzeOllama(prompt);
        } catch (ollamaError) {
          console.error('Ollama fallback failed:', ollamaError);
        }
      }
      
      if (provider !== 'lmstudio') {
        try {
          console.log('Trying LM Studio as fallback...');
          return await this.analyzeLMStudio(prompt);
        } catch (lmError) {
          console.error('LM Studio fallback failed:', lmError);
        }
      }
      
      throw new Error(`All AI providers failed. Last error: ${error.message}`);
    }
  }

  /**
   * Build the prompt for utility analysis
   */
  private buildUtilityPrompt(request: UtilityAnalysisRequest): string {
    const { utilityType, data } = request;
    
    let dataStr = '';
    data.forEach((entry, idx) => {
      dataStr += `\n${idx + 1}. Date: ${entry.date}, `;
      if (entry.usage !== undefined) {
        dataStr += `Usage: ${entry.usage} ${entry.usageUnit || 'units'}, `;
      }
      dataStr += `Cost: $${entry.cost}`;
    });

    return `You are an expert utility analyst. Analyze the following ${utilityType} utility data and provide actionable insights.

Data:${dataStr}

Please provide:
1. **Analysis**: Overall trends, patterns, and observations
2. **Insights**: Key findings about usage and costs
3. **Recommendations**: Specific, actionable advice to reduce costs

Format your response as JSON with the following structure:
{
  "analysis": "your detailed analysis here",
  "insights": ["insight 1", "insight 2", ...],
  "recommendations": ["recommendation 1", "recommendation 2", ...]
}`;
  }

  /**
   * Analyze using LM Studio
   */
  private async analyzeLMStudio(prompt: string): Promise<UtilityAnalysisResponse> {
    try {
      const response = await axios.post(
        `${this.lmStudioUrl}/chat/completions`,
        {
          model: 'local-model',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful utility analysis assistant. Always respond with valid JSON.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 1500,
        },
        {
          timeout: 60000, // 60 second timeout
        }
      );

      const content = response.data.choices[0].message.content;
      return this.parseAIResponse(content, 'LM Studio');
    } catch (error: any) {
      throw new Error(`LM Studio error: ${error.message}`);
    }
  }

  /**
   * Analyze using Ollama
   */
  private async analyzeOllama(prompt: string): Promise<UtilityAnalysisResponse> {
    try {
      const response = await axios.post(
        `${this.ollamaUrl}/api/generate`,
        {
          model: process.env.OLLAMA_MODEL || 'llama3',
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 1500,
          },
        },
        {
          timeout: 120000, // 120 second timeout for Ollama
        }
      );

      const content = response.data.response;
      return this.parseAIResponse(content, 'Ollama');
    } catch (error: any) {
      throw new Error(`Ollama error: ${error.message}`);
    }
  }

  /**
   * Analyze using OpenAI
   */
  private async analyzeOpenAI(prompt: string): Promise<UtilityAnalysisResponse> {
    if (!this.openaiClient) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const response = await this.openaiClient.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful utility analysis assistant. Always respond with valid JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 1500,
      });

      const content = response.choices[0].message.content || '';
      return this.parseAIResponse(content, 'OpenAI');
    } catch (error: any) {
      throw new Error(`OpenAI error: ${error.message}`);
    }
  }

  /**
   * Parse AI response and extract structured data
   */
  private parseAIResponse(content: string, provider: string): UtilityAnalysisResponse {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          provider,
          analysis: parsed.analysis || content,
          insights: Array.isArray(parsed.insights) ? parsed.insights : [],
          recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
        };
      }
      
      // Fallback: treat the entire response as analysis
      return {
        provider,
        analysis: content,
        insights: [],
        recommendations: [],
      };
    } catch (error) {
      // If parsing fails, return the raw content
      return {
        provider,
        analysis: content,
        insights: [],
        recommendations: [],
      };
    }
  }

  /**
   * Check which AI providers are available
   */
  async checkProviders(): Promise<AIProvider[]> {
    const providers: AIProvider[] = [];

    // Check LM Studio
    try {
      await axios.get(`${this.lmStudioUrl}/models`, { timeout: 5000 });
      providers.push({ name: 'lmstudio', enabled: true });
    } catch {
      providers.push({ name: 'lmstudio', enabled: false });
    }

    // Check Ollama
    try {
      await axios.get(`${this.ollamaUrl}/api/tags`, { timeout: 5000 });
      providers.push({ name: 'ollama', enabled: true });
    } catch {
      providers.push({ name: 'ollama', enabled: false });
    }

    // Check OpenAI
    providers.push({ 
      name: 'openai', 
      enabled: !!this.openaiClient 
    });

    return providers;
  }
}

export const aiService = new AIService();
