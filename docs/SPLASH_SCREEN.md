# Tattvik AI Splash Screen

A professional, animated splash screen component that displays when users first visit your app.

## 🎯 Features

- **Animated Logo Entrance**: Smooth scale and fade-in animation for the Tattvik AI logo
- **Progress Bar**: Animated loading progress with customizable duration
- **Loading Animation**: Subtle bouncing dots animation
- **Visit Detection**: Configurable to show on first visit or every visit
- **Responsive Design**: Works perfectly on all device sizes
- **Customizable**: Configurable duration, progress display, and callbacks
- **Professional Branding**: Uses your Tattvik AI logo with beautiful gradients

## 🚀 Quick Start

### Basic Usage

```tsx
import { SplashScreen } from '@/components/ui/SplashScreen';

const MyApp = () => {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      {showSplash && (
        <SplashScreen 
          onComplete={() => setShowSplash(false)}
          duration={3000}
          showProgress={true}
        />
      )}
      {/* Your app content */}
    </>
  );
};
```

### With Custom Hook

```tsx
import { useSplashScreen } from '@/hooks/useSplashScreen';
import { SplashScreen } from '@/components/ui/SplashScreen';

const MyApp = () => {
  const { showSplash, hideSplash } = useSplashScreen({
    duration: 3000,
    showOnFirstVisit: false // Show on every visit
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
};
```

## 📱 Component Props

### SplashScreen Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onComplete` | `() => void` | `undefined` | Callback when splash screen completes |
| `duration` | `number` | `3000` | Duration in milliseconds |
| `showProgress` | `boolean` | `true` | Whether to show progress bar |

### useSplashScreen Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | `number` | `3000` | Default duration for splash screen |
| `showOnFirstVisit` | `boolean` | `true` | Show on first visit only |
| `storageKey` | `string` | `'tattvik-splash-shown'` | LocalStorage key for tracking |

## 🎨 Customization

### Custom Duration

```tsx
const { showSplash, hideSplash } = useSplashScreen({
  duration: 5000, // 5 seconds
  showOnFirstVisit: true
});
```

### Always Show (Current Default)

```tsx
const { showSplash, hideSplash } = useSplashScreen({
  showOnFirstVisit: false // Show on every visit (current default)
});
```

### Custom Storage Key

```tsx
const { showSplash, hideSplash } = useSplashScreen({
  storageKey: 'my-custom-splash-key'
});
```

### Manual Control

```tsx
const { showSplash, resetSplash, hideSplash } = useSplashScreen({
  showOnFirstVisit: false
});

// Show splash screen manually
const handleShowSplash = () => {
  resetSplash();
};

// Hide splash screen manually
const handleHideSplash = () => {
  hideSplash();
};
```

## 🔧 Integration Examples

### In App.tsx (Global) - Shows on Every Visit

```tsx
import { AppWrapper } from '@/components/AppWrapper';

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <AppWrapper>
        <BrowserRouter>
          {/* Your app routes */}
        </BrowserRouter>
      </AppWrapper>
    </AuthProvider>
  </QueryClientProvider>
);
```

### In Specific Pages

```tsx
import { SplashScreen } from '@/components/ui/SplashScreen';

const WelcomePage = () => {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      {showSplash && (
        <SplashScreen 
          onComplete={() => setShowSplash(false)}
          duration={2000}
          showProgress={false}
        />
      )}
      
      <div className="welcome-content">
        <h1>Welcome to Tattvik AI</h1>
        {/* Page content */}
      </div>
    </>
  );
};
```

### With Loading States

```tsx
const DataPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showSplash && (
        <SplashScreen 
          onComplete={() => setShowSplash(false)}
          duration={isLoading ? 3000 : 1000}
          showProgress={true}
        />
      )}
      
      {!showSplash && (
        <div className="page-content">
          {/* Your page content */}
        </div>
      )}
    </>
  );
};
```

## 🎭 Animation Details

### Logo Animation
- **Entrance**: Scale from 0.8 to 1.0 with spring physics
- **Duration**: 800ms with easeOut timing
- **Effect**: Smooth, professional entrance
- **Size**: Large 192x192px (w-48 h-48) for maximum visual impact

### Text Animations
- **Title**: Slides up from below with 300ms delay
- **Subtitle**: Slides up with 600ms delay
- **Tagline**: Slides up with 900ms delay

### Progress Bar
- **Entrance**: Scales horizontally from 0 to 100%
- **Animation**: Smooth progress filling
- **Duration**: Updates every 60ms for smooth animation

### Loading Dots
- **Animation**: Bouncing scale and opacity
- **Timing**: 1.5s duration with staggered delays
- **Effect**: Subtle, professional loading indicator

## 🌈 Color Scheme

The splash screen uses a beautiful gradient background:

- **Primary**: Dark blue to purple gradient
- **Logo Background**: Blue gradient with glow effect
- **Progress Bar**: Cyan to purple gradient
- **Text**: White and light blue variations
- **Loading Dots**: Light blue with opacity changes

## 📱 Responsive Behavior

- **Mobile**: Optimized for small screens with appropriate spacing
- **Tablet**: Balanced layout for medium screens
- **Desktop**: Full-size display with optimal proportions
- **Touch**: Smooth animations optimized for touch devices

## 🔍 Testing

### Demo Page

Visit `/splash-demo` to test the splash screen functionality:

- **Show Splash Screen**: Manually trigger the splash screen
- **Reload Page**: Test first-visit behavior
- **Features Overview**: See all available features
- **Code Examples**: Copy-paste ready code snippets

### Local Testing

```bash
npm run dev
```

Then navigate to your app to see the splash screen in action.

## 🚀 Deployment

The splash screen is fully integrated with your Vercel deployment:

1. **Build**: All components are included in the production build
2. **Assets**: Logo files are served from the public directory
3. **Performance**: Optimized animations for smooth performance
4. **SEO**: No impact on search engine optimization

## 🎯 Best Practices

1. **Duration**: Keep splash screen under 5 seconds for best UX
2. **Content**: Use the time to show your brand and build anticipation
3. **Progress**: Always show progress bar for longer durations
4. **Testing**: Test on various devices and connection speeds
5. **Accessibility**: Ensure sufficient contrast and readable text

## 🐛 Troubleshooting

### Common Issues

1. **Logo Not Loading**: Check that the logo file exists in `/public/`
2. **Animation Not Working**: Ensure Framer Motion is properly installed
3. **Progress Bar Stuck**: Check that the duration is reasonable (>1000ms)
4. **Always Showing**: Verify `showOnFirstVisit` settings

### Debug Mode

```tsx
const { showSplash, hideSplash } = useSplashScreen({
  showOnFirstVisit: false, // Always show for debugging
  storageKey: 'debug-splash'
});
```

## 📚 Related Components

- **Logo**: `/src/components/ui/Logo.tsx`
- **AppWrapper**: `/src/components/AppWrapper.tsx`
- **useSplashScreen**: `/src/hooks/useSplashScreen.ts`

## 🤝 Contributing

To modify the splash screen:

1. **Styling**: Update the Tailwind classes in `SplashScreen.tsx`
2. **Animations**: Modify the Framer Motion configurations
3. **Logic**: Update the `useSplashScreen` hook
4. **Assets**: Replace logo files in the `public/` directory

## 📄 License

This component is part of the Tattvik AI application and follows the same licensing terms.
