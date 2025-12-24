export enum ModelType {
  MAN = 'Homem',
  WOMAN = 'Mulher',
  CHILD = 'Criança',
  Teenager = 'Adolescente',
  PlusSize = 'Modelo Plus Size',
  CUSTOM = 'Sua Foto'
}

export enum LightingStyle {
  VOGUE_SOFT = 'Vogue Soft (Editorial)',
  GOLDEN_HOUR = 'Golden Hour (Quente)',
  DRAMATIC_CONTRAST = 'Contraste Dramático',
  CYBER_GLITCH = 'Cyber Glitch Neon',
  LUXURY_WARM = 'Luxo Acolhedor'
}

export enum ScenarioType {
  MODERN_STUDIO = 'Estúdio Moderno',
  CHRISTMAS_DELUXE = 'Natal Mágico (Luxo)',
  FASHION_BOUTIQUE = 'Loja de Grife',
  URBAN_STREET = 'Street Style Urbano',
  CUSTOM = 'Personalizado'
}

export interface GeneratedImageResult {
  imageUrl: string;
  promptUsed?: string;
}

export interface AppState {
  isLoading: boolean;
  isVideoLoading: boolean;
  error: string | null;
  selectedModel: ModelType;
  selectedScenario: ScenarioType;
  customScenarioPrompt: string;
  lightingStyle: LightingStyle;
  brandText: string;
  productImage: string | null;
  customModelImage: string | null;
  result: GeneratedImageResult | null;
  videoUrl: string | null;
}