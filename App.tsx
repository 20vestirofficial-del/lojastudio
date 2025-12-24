import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageInput } from './components/ImageInput';
import { Controls } from './components/Controls';
import { Button } from './components/Button';
import { generateStudioImage, generateStudioVideo } from './services/geminiService';
import { ModelType, LightingStyle, ScenarioType, AppState } from './types';

export default function App() {
  const [apiKey, setApiKey] = useState<string>('');
  const [tempKey, setTempKey] = useState<string>('');
  
  const [state, setState] = useState<AppState>({
    isLoading: false,
    isVideoLoading: false,
    error: null,
    selectedModel: ModelType.WOMAN,
    selectedScenario: ScenarioType.MODERN_STUDIO,
    customScenarioPrompt: '',
    lightingStyle: LightingStyle.VOGUE_SOFT,
    brandText: '',
    productImage: null,
    customModelImage: null,
    result: null,
    videoUrl: null,
  });

  const [videoStatus, setVideoStatus] = useState<string>('');

  useEffect(() => {
    // Tenta recuperar a chave do localStorage (simulando persistência do BD)
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const handleSaveKey = () => {
    if (tempKey.trim().length > 10) {
      localStorage.setItem('gemini_api_key', tempKey);
      setApiKey(tempKey);
    } else {
      alert("Por favor insira uma chave API válida.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
    setTempKey('');
  };

  const handleGenerate = async () => {
    if (!state.productImage) {
      setState(prev => ({ ...prev, error: "Selecione a foto da roupa primeiro." }));
      return;
    }
    if (state.selectedModel === ModelType.CUSTOM && !state.customModelImage) {
      setState(prev => ({ ...prev, error: "Carregue sua foto para o modelo personalizado." }));
      return;
    }
    if (!state.brandText) {
      setState(prev => ({ ...prev, error: "Preencha o nome da marca para o letreiro neon." }));
      return;
    }
    if (state.selectedScenario === ScenarioType.CUSTOM && !state.customScenarioPrompt) {
        setState(prev => ({ ...prev, error: "Descreva o cenário personalizado." }));
        return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null, result: null, videoUrl: null }));

    try {
      const generatedImage = await generateStudioImage(
        apiKey,
        state.productImage,
        state.selectedModel,
        state.brandText,
        state.lightingStyle,
        state.selectedScenario,
        state.customScenarioPrompt,
        state.customModelImage
      );

      setState(prev => ({
        ...prev,
        isLoading: false,
        result: { imageUrl: generatedImage }
      }));
    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: `Erro: ${err.message}`
      }));
    }
  };

  const handleGenerateVideo = async () => {
    if (!state.result?.imageUrl) return;

    try {
      setState(prev => ({ ...prev, isVideoLoading: true, error: null }));
      setVideoStatus('O Veo está criando seu vídeo...');

      const videoUrl = await generateStudioVideo(apiKey, state.result.imageUrl, state.brandText);
      setState(prev => ({ ...prev, isVideoLoading: false, videoUrl }));
    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isVideoLoading: false, 
        error: "O recurso de Vídeo exige uma conta Google Cloud com faturamento ativado (Use sua chave de projeto pago)." 
      }));
    }
  };

  const handleReset = () => setState(prev => ({ ...prev, result: null, videoUrl: null, error: null }));

  if (!apiKey) {
    return (
      <div className="min-h-screen bg-studio-900 text-gray-100 font-sans flex items-center justify-center p-4">
        <div className="bg-studio-800 border border-studio-700 p-8 rounded-3xl max-w-md w-full shadow-2xl">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-extrabold tracking-tighter text-white mb-2">
              NEON <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">STUDIO</span>
            </h1>
            <p className="text-gray-400 text-sm">Configure sua API Key para entrar.</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">Google Gemini API Key</label>
              <input 
                type="password" 
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder="Cole sua chave AI Studio aqui..."
                className="w-full bg-studio-900 border border-studio-700 rounded-xl py-3 px-4 text-white focus:border-neon-purple focus:outline-none transition-colors"
              />
              <p className="text-[10px] text-gray-600 mt-2">
                Sua chave será salva localmente no navegador (simulação de DB seguro).
              </p>
            </div>
            <button 
              onClick={handleSaveKey}
              className="w-full py-3 px-6 rounded-xl font-bold bg-white text-black hover:bg-gray-200 transition-colors"
            >
              Entrar no App
            </button>
            <div className="text-center">
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-xs text-neon-blue hover:underline">
                Obter chave gratuitamente
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-studio-900 text-gray-100 font-sans selection:bg-neon-purple pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="relative">
          <Header />
          <button onClick={handleLogout} className="absolute top-8 right-0 text-xs text-gray-600 hover:text-red-400">
            Sair / Trocar Chave
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          <div className="bg-studio-800/40 backdrop-blur-md p-6 rounded-[2rem] border border-studio-700 shadow-2xl space-y-8">
            <ImageInput 
              currentImage={state.productImage}
              onImageSelected={(base64) => setState(prev => ({ ...prev, productImage: base64, error: null }))}
            />

            <Controls 
              selectedModel={state.selectedModel}
              onModelChange={(model) => setState(prev => ({ ...prev, selectedModel: model, error: null }))}
              selectedScenario={state.selectedScenario}
              onScenarioChange={(scenario) => setState(prev => ({ ...prev, selectedScenario: scenario }))}
              customScenarioPrompt={state.customScenarioPrompt}
              onCustomScenarioChange={(text) => setState(prev => ({ ...prev, customScenarioPrompt: text }))}
              customModelImage={state.customModelImage}
              onCustomModelImageChange={(base64) => setState(prev => ({ ...prev, customModelImage: base64, error: null }))}
              lightingStyle={state.lightingStyle}
              onLightingChange={(style) => setState(prev => ({ ...prev, lightingStyle: style }))}
              brandText={state.brandText}
              onBrandTextChange={(text) => setState(prev => ({ ...prev, brandText: text }))}
            />

            {state.error && (
              <div className="bg-red-900/20 border border-red-800 text-red-400 p-4 rounded-xl text-xs">
                {state.error}
              </div>
            )}

            <Button onClick={handleGenerate} isLoading={state.isLoading}>
              {state.isLoading ? 'Renderizando...' : 'Gerar Foto Editorial (Grátis)'}
            </Button>
          </div>

          <div className="bg-studio-800/40 backdrop-blur-md p-6 rounded-[2rem] border border-studio-700 shadow-2xl min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
            {state.isLoading || state.isVideoLoading ? (
              <div className="flex flex-col items-center z-10 space-y-6 text-center">
                <div className="w-16 h-16 border-2 border-studio-700 border-t-neon-blue rounded-full animate-spin"></div>
                <p className="text-gray-400 animate-pulse">{state.isVideoLoading ? videoStatus : 'Criando seu look premium...'}</p>
              </div>
            ) : state.videoUrl ? (
              <div className="w-full h-full flex flex-col z-10">
                <video src={state.videoUrl} controls autoPlay loop className="w-full rounded-2xl border border-studio-700 aspect-[9/16] object-cover" />
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <a href={state.videoUrl} download="look.mp4" className="bg-neon-blue text-black py-3 rounded-xl font-bold text-center">Baixar Vídeo</a>
                  <button onClick={handleReset} className="bg-studio-700 py-3 rounded-xl">Novo Look</button>
                </div>
              </div>
            ) : state.result ? (
              <div className="w-full h-full flex flex-col z-10 animate-in fade-in duration-500">
                <img src={state.result.imageUrl} alt="Resultado" className="w-full rounded-2xl border border-studio-700 shadow-2xl" />
                <div className="mt-6 space-y-4">
                  <button onClick={handleGenerateVideo} className="w-full bg-white text-black py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors">
                    <span>🎬 Animando Look (Requer Billing)</span>
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <a href={state.result.imageUrl} download="look.png" className="bg-studio-700 py-2.5 rounded-xl text-center font-medium">Baixar Foto</a>
                    <button onClick={handleReset} className="text-gray-500 text-sm">Reiniciar</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center p-8 opacity-50">
                <h3 className="text-xl font-bold mb-2">Seu Estúdio Gratuito</h3>
                <p className="text-sm max-w-xs mx-auto">Configure os detalhes ao lado e clique em Gerar para ver o resultado usando Gemini Flash.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}