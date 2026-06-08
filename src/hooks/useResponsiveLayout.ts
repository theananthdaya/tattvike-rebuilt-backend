import { useDeviceType, DeviceType } from './useDeviceType';

export type LayoutType = 'stack' | 'grid' | 'dashboard';
export type NavigationType = 'bottom-tabs' | 'left-nav' | 'sidebar';

export interface ResponsiveLayoutConfig {
  layout: LayoutType;
  navigation: NavigationType;
  columns: number;
  cardSize: 'small' | 'medium' | 'large';
  touchTargets: 'small' | 'medium' | 'large';
  spacing: 'compact' | 'normal' | 'spacious';
  typography: 'small' | 'medium' | 'large';
}

const LAYOUT_CONFIGS: Record<DeviceType, ResponsiveLayoutConfig> = {
  mobile: {
    layout: 'stack',
    navigation: 'bottom-tabs',
    columns: 1,
    cardSize: 'large',
    touchTargets: 'large',
    spacing: 'normal',
    typography: 'medium'
  },
  tablet: {
    layout: 'grid',
    navigation: 'left-nav',
    columns: 2,
    cardSize: 'medium',
    touchTargets: 'medium',
    spacing: 'normal',
    typography: 'medium'
  },
  desktop: {
    layout: 'dashboard',
    navigation: 'sidebar',
    columns: 3,
    cardSize: 'small',
    touchTargets: 'small',
    spacing: 'compact',
    typography: 'small'
  }
};

export const useResponsiveLayout = () => {
  const { deviceType, capabilities } = useDeviceType();
  
  const config = LAYOUT_CONFIGS[deviceType];
  
  // Get CSS classes based on configuration
  const getLayoutClasses = () => {
    const baseClasses = 'transition-all duration-300';
    
    switch (config.layout) {
      case 'stack':
        return `${baseClasses} space-y-4 p-4`;
      case 'grid':
        return `${baseClasses} grid gap-6 p-6`;
      case 'dashboard':
        return `${baseClasses} grid gap-4 p-8`;
      default:
        return baseClasses;
    }
  };

  const getGridClasses = () => {
    switch (config.columns) {
      case 1:
        return 'grid-cols-1';
      case 2:
        return 'grid-cols-1 md:grid-cols-2';
      case 3:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
      default:
        return 'grid-cols-1';
    }
  };

  const getCardClasses = () => {
    const baseClasses = 'rounded-lg shadow-sm border';
    
    switch (config.cardSize) {
      case 'large':
        return `${baseClasses} p-6 min-h-[200px]`;
      case 'medium':
        return `${baseClasses} p-4 min-h-[150px]`;
      case 'small':
        return `${baseClasses} p-3 min-h-[120px]`;
      default:
        return baseClasses;
    }
  };

  const getTouchTargetClasses = () => {
    switch (config.touchTargets) {
      case 'large':
        return 'min-h-[48px] min-w-[48px] text-lg';
      case 'medium':
        return 'min-h-[40px] min-w-[40px] text-base';
      case 'small':
        return 'min-h-[32px] min-w-[32px] text-sm';
      default:
        return '';
    }
  };

  const getSpacingClasses = () => {
    switch (config.spacing) {
      case 'compact':
        return 'space-y-2 gap-2';
      case 'normal':
        return 'space-y-4 gap-4';
      case 'spacious':
        return 'space-y-6 gap-6';
      default:
        return 'space-y-4 gap-4';
    }
  };

  const getTypographyClasses = () => {
    switch (config.typography) {
      case 'small':
        return 'text-sm';
      case 'medium':
        return 'text-base';
      case 'large':
        return 'text-lg';
      default:
        return 'text-base';
    }
  };

  return {
    deviceType,
    capabilities,
    config,
    isMobile: deviceType === 'mobile',
    isTablet: deviceType === 'tablet',
    isDesktop: deviceType === 'desktop',
    getLayoutClasses,
    getGridClasses,
    getCardClasses,
    getTouchTargetClasses,
    getSpacingClasses,
    getTypographyClasses,
    // Helper methods
    shouldUseBottomNav: config.navigation === 'bottom-tabs',
    shouldUseLeftNav: config.navigation === 'left-nav',
    shouldUseSidebar: config.navigation === 'sidebar',
    shouldStackLayout: config.layout === 'stack',
    shouldGridLayout: config.layout === 'grid',
    shouldDashboardLayout: config.layout === 'dashboard'
  };
}; 