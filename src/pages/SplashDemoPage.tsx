import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSplashScreen } from '@/hooks/useSplashScreen';
import { SplashScreen } from '@/components/ui/SplashScreen';

const SplashDemoPage = () => {
  const { showSplash, resetSplash } = useSplashScreen({
    showOnFirstVisit: false // Don't show automatically on this demo page
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">Splash Screen Demo</h1>
          <p className="text-xl text-gray-600">
            Test the Tattvik AI splash screen functionality
          </p>
        </div>

        {/* Demo Controls */}
        <Card>
          <CardHeader>
            <CardTitle>Controls</CardTitle>
            <CardDescription>
              Use these buttons to test the splash screen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <Button 
                onClick={resetSplash}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Show Splash Screen
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </Button>
            </div>
            
            <div className="text-sm text-gray-600">
              <p>• Click "Show Splash Screen" to trigger the splash screen</p>
              <p>• The splash screen will show for 3 seconds by default</p>
              <p>• In the main app, splash screen shows on every visit to index page</p>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Animated logo entrance</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Progress bar animation</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Loading dots animation</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>First-visit detection</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Configurable duration</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Progress bar toggle</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Custom callbacks</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Responsive design</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Code Example */}
        <Card>
          <CardHeader>
            <CardTitle>Usage Example</CardTitle>
            <CardDescription>
              How to use the splash screen in your components
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
{`import { useSplashScreen } from '@/hooks/useSplashScreen';
import { SplashScreen } from '@/components/ui/SplashScreen';

const MyComponent = () => {
  const { showSplash, hideSplash } = useSplashScreen({
    duration: 3000,
    showOnFirstVisit: true
  });

  return (
    <>
      {showSplash && (
        <SplashScreen 
          onComplete={hideSplash}
          duration={3000}
          showProgress={true}
        />
      )}
      {/* Your app content */}
    </>
  );
};`}
            </pre>
          </CardContent>
        </Card>
      </div>

      {/* Splash Screen */}
      {showSplash && (
        <SplashScreen 
          onComplete={resetSplash}
          duration={3000}
          showProgress={true}
        />
      )}
    </div>
  );
};

export default SplashDemoPage;
