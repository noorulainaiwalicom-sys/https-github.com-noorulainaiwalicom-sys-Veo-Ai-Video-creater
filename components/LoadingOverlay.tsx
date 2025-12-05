import React from 'react';

interface LoadingOverlayProps {
  statusMessage: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ statusMessage }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center w-full max-w-2xl mx-auto">
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin"></div>
        <div className="absolute inset-2 border-r-4 border-purple-500 rounded-full animate-spin animation-delay-150"></div>
        <div className="absolute inset-4 border-b-4 border-pink-500 rounded-full animate-spin animation-delay-300"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-8 h-8 text-white opacity-80" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path fillRule="evenodd" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0zM2 12C2 6.48 6.48 2 12 2s10 4.48 10 10-4.48 10-10 10S2 17.52 2 12z" clipRule="evenodd" />
            </svg>
        </div>
      </div>
      
      <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">
        Generating Video
      </h3>
      <p className="text-gray-400 text-lg animate-pulse">{statusMessage}</p>
      
      <div className="mt-8 w-64 h-1 bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-gradient w-full origin-left"></div>
      </div>
      
      <div className="mt-4 p-4 bg-gray-900/50 border border-gray-800 rounded-lg text-sm text-gray-500 max-w-md">
        <p>💡 Tip: Video generation usually takes 1-2 minutes. Please don't close this tab.</p>
      </div>
    </div>
  );
};