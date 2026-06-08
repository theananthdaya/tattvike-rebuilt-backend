import React from 'react';
import { useDeviceType } from '@/hooks/useDeviceType';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const DeviceDebugger: React.FC = () => {
  const { deviceType, capabilities, breakpoints } = useDeviceType();
  const { config, getLayoutClasses, getCardClasses } = useResponsiveLayout();

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Device Debugger
          <Badge variant={deviceType === 'mobile' ? 'destructive' : deviceType === 'tablet' ? 'secondary' : 'default'}>
            {deviceType.toUpperCase()}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2">Device Information</h4>
            <div className="space-y-1 text-sm">
              <div>Type: {deviceType}</div>
              <div>Screen: {capabilities.screenWidth} × {capabilities.screenHeight}</div>
              <div>Touch: {capabilities.hasTouch ? 'Yes' : 'No'}</div>
              <div>Voice: {capabilities.hasVoice ? 'Yes' : 'No'}</div>
              <div>Offline: {capabilities.hasOffline ? 'Yes' : 'No'}</div>
              <div>Connection: {capabilities.connectionSpeed}</div>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">Layout Configuration</h4>
            <div className="space-y-1 text-sm">
              <div>Layout: {config.layout}</div>
              <div>Navigation: {config.navigation}</div>
              <div>Columns: {config.columns}</div>
              <div>Card Size: {config.cardSize}</div>
              <div>Touch Targets: {config.touchTargets}</div>
              <div>Spacing: {config.spacing}</div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Breakpoints</h4>
          <div className="space-y-1 text-sm">
            <div>Mobile: {breakpoints.mobile.min}px - {breakpoints.mobile.max}px</div>
            <div>Tablet: {breakpoints.tablet.min}px - {breakpoints.tablet.max}px</div>
            <div>Desktop: {breakpoints.desktop.min}px+</div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Generated Classes</h4>
          <div className="space-y-1 text-sm">
            <div>Layout: <code className="bg-muted px-1 rounded">{getLayoutClasses()}</code></div>
            <div>Card: <code className="bg-muted px-1 rounded">{getCardClasses()}</code></div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}; 