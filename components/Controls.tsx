import React, { useRef } from 'react';
import { ModelType, LightingStyle, ScenarioType } from '../types';

interface ControlsProps {
  selectedModel: ModelType;
  onModelChange: (model: ModelType) => void;
  selectedScenario: ScenarioType;
  onScenarioChange: (scenario: ScenarioType) => void;
  customScenarioPrompt: string;
  onCustomScenarioChange: (text: string) => void;
  customModelImage: string | null;
  onCustomModelImageChange: (base64: string) => void;
  brandText: string;
  onBrandTextChange: (text: string) => void;
  lightingStyle: LightingStyle;
  onLightingChange: (style: LightingStyle) => void;
}

export const Controls: React.FC<ControlsProps> = ({ 
  selectedModel, 
  onModelChange, 
  selectedScenario,
  onScenarioChange,
  customScenarioPrompt,
  onCustomScenarioChange,
  customModelImage,
  onCustomModelImageChange,
  brandText, 
  onBrandTextChange,
  lightingStyle,
  onLightingChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onCustomModelImageChange(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8">
      {/* 2. Cenário */}
      <div>
        <label className="block text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
          <span className="bg-neon-blue w-1 h-4 rounded-full"></span> 2. Cenário do Ambiente
        </label>
        <div className="grid grid-cols-2 gap-2 mb-3">
          {Object.values(ScenarioType).map((scenario) => (
            <button
              key={scenario}
              onClick={() => onScenarioChange(scenario)}
              className={`p-3 rounded-xl text-xs font-medium transition-all border text-left
                ${selectedScenario === scenario 
                  ? 'bg-neon-blue/10 border-neon-blue text-white shadow-[0_0_15px_rgba(0,255,255,0.1)]' 
                  : 'bg-studio-800 border-studio-700 text-gray-500 hover:border-gray-600'
                }`}
            >
              {scenario}
            </button>
          ))}
        </div>
        
        {/* Campo de Texto para Cenário Customizado */}
        {selectedScenario === ScenarioType.CUSTOM && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <textarea
              value={customScenarioPrompt}
              onChange={(e) => onCustomScenarioChange(e.target.value)}
              placeholder="Descreva o cenário dos seus sonhos... (ex: Uma praia futurista ao pôr do sol com areia roxa)"
              className="w-full bg-studio-800 border border-neon-blue rounded-xl py-3 px-4 text-white text-sm focus:outline-none transition-colors h-24 resize-none"
            />
          </div>
        )}
      </div>

      {/* 3. Modelo */}
      <div>
        <label className="block text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
          <span className="bg-neon-purple w-1 h-4 rounded-full"></span> 3. Tipo de Modelo
        </label>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(ModelType).map((type) => (
            <button
              key={type}
              onClick={() => onModelChange(type)}
              className={`py-2 px-2 rounded-lg text-[10px] md:text-xs font-bold transition-all border
                ${selectedModel === type 
                  ? 'bg-neon-purple/20 border-neon-purple text-white shadow-[0_0_10px_rgba(189,0,255,0.2)]' 
                  : 'bg-studio-800 border-studio-700 text-gray-500 hover:text-gray-300'
                }`}
            >
              {type === ModelType.CUSTOM ? '👤 ' + type : type}
            </button>
          ))}
        </div>

        {selectedModel === ModelType.CUSTOM && (
          <div className="mt-3 animate-in fade-in slide-in-from-top-2 duration-300">
             <div 
               onClick={() => fileInputRef.current?.click()}
               className={`relative border border-dashed rounded-xl h-32 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden
                 ${customModelImage ? 'border-neon-purple bg-studio-800' : 'border-studio-700 hover:border-gray-500 bg-studio-800/30'}
               `}
             >
               <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
               {customModelImage ? (
                 <img src={customModelImage} alt="Custom" className="w-full h-full object-contain" />
               ) : (
                 <div className="text-center text-[10px] text-gray-500">
                   <p>Sua Foto (Corpo Inteiro)</p>
                 </div>
               )}
             </div>
          </div>
        )}
      </div>

      {/* 4. Iluminação */}
      <div>
        <label className="block text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
          <span className="bg-white w-1 h-4 rounded-full"></span> 4. Estilo de Iluminação
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {Object.values(LightingStyle).map((style) => (
            <button
              key={style}
              onClick={() => onLightingChange(style)}
              className={`py-2.5 px-3 rounded-xl text-xs font-medium transition-all border text-left
                ${lightingStyle === style 
                  ? 'bg-white/10 border-white text-white' 
                  : 'bg-studio-800 border-studio-700 text-gray-500 hover:border-gray-600'
                }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Customização de Texto */}
      <div className="w-full">
        <label className="block text-[10px] font-bold text-neon-blue mb-2 uppercase tracking-[0.2em]">Neon Sign</label>
        <input
          type="text"
          value={brandText}
          onChange={(e) => onBrandTextChange(e.target.value)}
          placeholder="Nome da sua Marca ou Loja"
          className="w-full bg-studio-800 border border-studio-700 rounded-xl py-3 px-4 text-white text-sm focus:border-neon-blue focus:outline-none transition-colors"
        />
      </div>
    </div>
  );
};