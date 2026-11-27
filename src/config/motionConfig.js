/**
 * Centralized Motion & 3D Scroll Animation Controls
 * -----------------------------------------------------------------------------
 * Adjust animation speed, 3D tilt intensity, and scroll transition distances
 * here without hunting through individual components.
 */

export const motionConfig = {
  // Shared-element Hero -> About profile photo flight
  sharedPortrait: {
    // Fraction of viewport height from top where the About slot settles at t = 1
    aboutViewportAnchorDesktop: 0.24,
    aboutViewportAnchorMobile: 0.22,
    // Peak 3D rotation & scale boost mid-flight (desktop)
    arcRotateYDeg: -14,
    arcRotateXDeg: 6,
    arcScaleBoost: 0.06,
    // Mobile multiplier (keeps mobile motion gentler)
    mobileIntensity: 0.35,
    // Smoothing factor (0.12 - 1.0; higher = snappier, 1 = direct scroll lock)
    lerpSmoothing: 0.22,
  },

  // Section-wise 3D transition intensity
  sections: {
    revealDuration: 0.65,
    revealDistanceY: 32,
    desktopPerspective: 1100,
    cardTiltMaxDeg: 4.5,
    parallaxShiftY: 36,
  },
};
