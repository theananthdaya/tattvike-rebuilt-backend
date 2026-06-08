import React, { useState } from 'react';
import { VoiceInputButton } from '@/components/ui/voice-input-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDeviceType } from '@/hooks/useDeviceType';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const VoiceInputDemoPage: React.FC = () => {
  const navigate = useNavigate();
  const { capabilities } = useDeviceType();
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);

  const handleTranscript = (text: string) => {
    setTranscript(text);
    // Note: confidence is handled internally by the VoiceInputButton component
  };

  const clearTranscript = () => {
    setTranscript('');
    setConfidence(0);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Voice Input Demo</h1>
        <p className="text-gray-600">Test the voice input functionality for the AI revision chat</p>
      </div>

      {/* Device Capabilities */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Device Capabilities</CardTitle>
          <CardDescription>Your device's voice input support status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span>Voice Input Support:</span>
              <Badge variant={capabilities.hasVoice ? "default" : "destructive"}>
                {capabilities.hasVoice ? "Supported" : "Not Supported"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Touch Support:</span>
              <Badge variant={capabilities.hasTouch ? "default" : "secondary"}>
                {capabilities.hasTouch ? "Yes" : "No"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Device Type:</span>
              <Badge variant="outline">
                {capabilities.screenWidth <= 480 ? "Mobile" : capabilities.screenWidth <= 1024 ? "Tablet" : "Desktop"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Voice Input Test */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Voice Input Test</CardTitle>
          <CardDescription>Click the microphone button and speak to test voice recognition</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center space-y-4">
            <VoiceInputButton
              onTranscript={handleTranscript}
              size="lg"
              showTranscript={true}
              autoSubmit={false}
              integrated={false}
            />
            
            {transcript && (
              <div className="w-full max-w-md">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-blue-800 font-medium">Transcript:</span>
                    <Badge variant="outline" className="text-blue-700">
                      Voice input received
                    </Badge>
                  </div>
                  <p className="text-blue-900 text-lg">{transcript}</p>
                  <Button
                    onClick={clearTranscript}
                    variant="outline"
                    size="sm"
                    className="mt-3"
                  >
                    Clear
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Usage Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>How to Use</CardTitle>
          <CardDescription>Instructions for using voice input in the AI revision chat</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>Click the microphone icon in the chat input area</p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>Allow microphone access when prompted by your browser</p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>Speak clearly into your microphone</p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>The transcript will appear in the input field</p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>Click send or press Enter to submit your question</p>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">Browser Compatibility</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Chrome/Edge: Full support</li>
              <li>• Firefox: Full support</li>
              <li>• Safari: Limited support (iOS 14.5+)</li>
              <li>• Mobile browsers: Generally well-supported</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
