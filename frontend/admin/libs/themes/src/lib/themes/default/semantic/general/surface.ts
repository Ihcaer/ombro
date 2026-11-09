export const surface = {
  base: {
    'bg-color': '{customPrimitive.color.brandBlue.700}',
    padding: '{customPrimitive.spacing.2}',
    gap: { vertical: '{customPrimitive.spacing.0}', horizontal: '{customPrimitive.spacing.5}' },
  },
  subtle: {
    bg: {
      color: '#ffffff0a',
      blur: '{customPrimitive.blur.sm}',
    },
    border: {
      width: '{customPrimitive.borderWidth.sm}',
      style: '{customPrimitive.borderStyle.solid}',
      color: 'rgba(255, 255, 255, 0.1)',
      radius: '{borderRadius.2xl}',
    },
  },
  raised: {
    'bg-color': '{customPrimitive.color.brandBlue.600}',
    border: {
      width: '{customPrimitive.borderWidth.sm}',
      style: '{customPrimitive.borderStyle.solid}',
      color: 'rgba(255, 255, 255, 0.1)',
      radius: '{borderRadius.2xl}',
    },
  },
} as const;
