import React, { useState, useCallback } from 'react';
import { generateVideo } from './services/geminiService';
import { LoadingOverlay } from './components/LoadingOverlay';
import { VideoPlayer } from './components/VideoPlayer';
import { VideoState, AspectRatio, Resolution } from './types';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE);
  const [resolution, setResolution] = useState<Resolution>(Resolution.HD);
  const [videoState, setVideoState] = useState<VideoState>({
    isLoading: false,
    videoUrl: null,
    error: null,
    statusMessage: '',
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!prompt.trim()) return;

    setVideoState({
      isLoading: true,
      videoUrl: null,
      error: null,
      statusMessage: 'Starting connection...',
    });

    try {
      const url = await generateVideo(
        prompt, 
        aspectRatio, 
        resolution,
        (status) => setVideoState(prev => ({ ...prev, statusMessage: status }))
      );
      
      setVideoState({
        isLoading: false,
        videoUrl: url,
        error: null,
        statusMessage: '',
      });
    } catch (err: any) {
      setVideoState({
        isLoading: false,
        videoUrl: null,
        error: err.message,
        statusMessage: '',
      });
    }
  };

  const handleDownload = useCallback(() => {
    if (videoState.videoUrl) {
      const a = document.createElement('a');
      a.href = videoState.videoUrl;
      a.download = `veo-generated-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }, [videoState.videoUrl]);

  const handleReset = useCallback(() => {
    setVideoState({
      isLoading: false,
      videoUrl: null,
      error: null,
      statusMessage: '',
    });
    setPrompt('');
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white selection:bg-purple-500 selection:text-white flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              Veo Creator
            </h1>
          </div>
          <div className="text-sm text-gray-500">
            Powered by Gemini
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 sm:p-8 relative">
        {/* Ambient Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-purple-900/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>

        <div className="w-full max-w-4xl mx-auto">
          
          {/* Error Message */}
          {videoState.error && (
            <div className="mb-8 p-4 bg-red-900/30 border border-red-800 rounded-xl flex items-start gap-3 text-red-200">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-semibold">Generation Failed</h3>
                <p className="text-sm opacity-80">{videoState.error}</p>
              </div>
            </div>
          )}

          {/* View: Loading */}
          {videoState.isLoading && (
            <LoadingOverlay statusMessage={videoState.statusMessage} />
          )}

          {/* View: Result */}
          {!videoState.isLoading && videoState.videoUrl && (
            <VideoPlayer 
              videoUrl={videoState.videoUrl} 
              onDownload={handleDownload} 
              onReset={handleReset} 
            />
          )}

          {/* View: Input Form */}
          {!videoState.isLoading && !videoState.videoUrl && (
            <div className="animate-fade-in-up space-y-8">
              <div className="text-center space-y-4">
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                  <span className="block text-white">Turn your words into</span>
                  <span className="block bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-blue-400 to-emerald-400 animate-gradient">
                    Cinema-Quality Video
                  </span>
                </h2>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                  Enter a prompt below and let Google's Veo AI generate a stunning video for you in minutes.
                </p>
              </div>

              <form onSubmit={handleGenerate} className="bg-gray-900/50 backdrop-blur-xl border border-gray-800 p-6 md:p-8 rounded-3xl shadow-2xl">
                <div className="space-y-6">
                  <div>
                    <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
                      Prompt
                    </label>
                    <textarea
                      id="prompt"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="A cyberpunk street at night, neon lights reflecting on wet pavement, cinematic lighting, 4k..."
                      className="w-full h-32 bg-gray-950 border border-gray-700 rounded-xl p-4 text-white placeholder-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none text-lg"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Aspect Ratio
                      </label>
                      <div className="grid grid-cols-2 gap-2 bg-gray-950 p-1 rounded-lg border border-gray-700">
                        <button
                          type="button"
                          onClick={() => setAspectRatio(AspectRatio.LANDSCAPE)}
                          className={`py-2 px-4 rounded-md text-sm font-medium transition-all ${
                            aspectRatio === AspectRatio.LANDSCAPE
                              ? 'bg-gray-800 text-white shadow-sm'
                              : 'text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          Landscape (16:9)
                        </button>
                        <button
                          type="button"
                          onClick={() => setAspectRatio(AspectRatio.PORTRAIT)}
                          className={`py-2 px-4 rounded-md text-sm font-medium transition-all ${
                            aspectRatio === AspectRatio.PORTRAIT
                              ? 'bg-gray-800 text-white shadow-sm'
                              : 'text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          Portrait (9:16)
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Resolution
                      </label>
                      <div className="grid grid-cols-2 gap-2 bg-gray-950 p-1 rounded-lg border border-gray-700">
                        <button
                          type="button"
                          onClick={() => setResolution(Resolution.HD)}
                          className={`py-2 px-4 rounded-md text-sm font-medium transition-all ${
                            resolution === Resolution.HD
                              ? 'bg-gray-800 text-white shadow-sm'
                              : 'text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          720p (HD)
                        </button>
                        <button
                          type="button"
                          onClick={() => setResolution(Resolution.FHD)}
                          className={`py-2 px-4 rounded-md text-sm font-medium transition-all ${
                            resolution === Resolution.FHD
                              ? 'bg-gray-800 text-white shadow-sm'
                              : 'text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          1080p (FHD)
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!prompt.trim()}
                    className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-lg rounded-xl shadow-lg transform transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                  >
                    <span>Generate Video</span>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </button>
                </div>
              </form>

              <div className="text-center text-sm text-gray-600">
                <p>Note: This requires a paid Google Cloud Project linked to Gemini API.</p>
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-purple-400 hover:text-purple-300 underline">
                  Learn about billing
                </a>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;