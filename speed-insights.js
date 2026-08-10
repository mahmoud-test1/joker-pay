// Vercel Speed Insights initialization
// This file loads and initializes Vercel Speed Insights for performance monitoring
import { injectSpeedInsights } from './node_modules/@vercel/speed-insights/dist/index.mjs';

// Initialize Speed Insights with default configuration
// The injectSpeedInsights function will automatically:
// - Detect the environment (production/development)
// - Load the appropriate Speed Insights script
// - Begin collecting Core Web Vitals metrics (LCP, FID, CLS, etc.)
injectSpeedInsights({
  // Optional: Set sample rate (1.0 = 100% of page views)
  // sampleRate: 1.0,
  
  // Optional: Enable debug mode in development
  // debug: true,
  
  // Optional: Custom route for SPAs (not needed for this static site)
  // route: window.location.pathname,
});

// Log initialization in development
if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
  console.log('[Vercel Speed Insights] Initialized');
}
