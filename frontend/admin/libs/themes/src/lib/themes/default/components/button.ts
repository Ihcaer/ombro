import { ButtonDesignTokens } from '@primeuix/themes/types/button';

export const button: ButtonDesignTokens = {
  root: {
    borderRadius: '{borderRadius.md}',
    gap: '{customPrimitive.spacing.2}',
    paddingX: '{customPrimitive.spacing.4}',
    paddingY: '{customPrimitive.spacing.2}',
    fontSize: '0.875rem',
    raisedShadow: '0 2px 4px 0 rgb(0 0 0 / 25%)',
  },
  colorScheme: {
    dark: {
      root: {
        // severity="primary"
        primary: {
          background: '{primary.300}',
          color: '{customPrimitive.color.grey.700}',
          borderColor: '{primary.300}',

          hoverBackground: '{primary.200}',
          hoverBorderColor: '{primary.200}',

          activeBackground: '{primary.100}',
          activeBorderColor: '{primary.100}',
        },
        // severity="secondary"
        secondary: {
          background: '{customPrimitive.color.grey.300}',
          color: '{customPrimitive.color.grey.700}',
          borderColor: '{customPrimitive.color.grey.300}',

          hoverBackground: '{customPrimitive.color.grey.200}',
          hoverBorderColor: '{customPrimitive.color.grey.200}',

          activeBackground: '{customPrimitive.color.grey.100}',
          activeBorderColor: '{customPrimitive.color.grey.100}',
        },
        // severity="success"
        success: {
          background: '{customPrimitive.color.sageGreen.400}',
          color: '{customPrimitive.color.grey.700}',
          borderColor: '{customPrimitive.color.sageGreen.400}',

          hoverBackground: '{customPrimitive.color.sageGreen.300}',
          hoverBorderColor: '{customPrimitive.color.sageGreen.300}',

          activeBackground: '{customPrimitive.color.sageGreen.200}',
          activeBorderColor: '{customPrimitive.color.sageGreen.200}',
        },
        // severity="warn"
        warn: {
          background: '{customPrimitive.color.amberEarth.300}',
          color: '{customPrimitive.color.grey.700}',
          borderColor: '{customPrimitive.color.amberEarth.300}',

          hoverBackground: '{customPrimitive.color.amberEarth.200}',
          hoverBorderColor: '{customPrimitive.color.amberEarth.200}',

          activeBackground: '{customPrimitive.color.amberEarth.100}',
          activeBorderColor: '{customPrimitive.color.amberEarth.100}',
        },
        // severity="danger"
        danger: {
          background: '{customPrimitive.color.dustyRose.500}',
          color: '{customPrimitive.color.grey.700}',
          borderColor: '{customPrimitive.color.dustyRose.500}',

          hoverBackground: '{customPrimitive.color.dustyRose.400}',
          hoverBorderColor: '{customPrimitive.color.dustyRose.400}',

          activeBackground: '{customPrimitive.color.dustyRose.300}',
          activeBorderColor: '{customPrimitive.color.dustyRose.300}',
        },
      },
      text: {
        primary: { color: '{primary.300}' },
        secondary: { color: '{customPrimitive.color.grey.300}' },
      },
    },
  },
  extend: {
    colorScheme: {
      dark: {
        root: {
          // [severity]="$any('neutral')"
          neutral: {
            background: '{customPrimitive.color.grey.300}',
            color: '{customPrimitive.color.grey.700}',
            borderColor: '{customPrimitive.color.grey.300}',

            hoverBackground: '{customPrimitive.color.grey.300}',
            hoverBorderColor: '{customPrimitive.color.grey.300}',

            activeBackground: '{customPrimitive.color.grey.300}',
            activeBorderColor: '{customPrimitive.color.grey.300}',
          },
        },
        text: {
          neutral: {
            color: '{customPrimitive.color.grey.300}',
            hoverBackground: '{customPrimitive.color.grey.700}',
            activeBackground: '{customPrimitive.color.grey.600}',
          },
        },
      },
    },
  },
  css: (options) => {
    const dt = options?.dt;
    if (!dt) return '';
    return `
      .p-button-neutral {
        background: ${dt('button.neutral.background')};
        color: ${dt('button.neutral.color')};
        border-color: ${dt('button.neutral.borderColor')};
      }
      .p-button-neutral:not(:disabled):hover {
        background: ${dt('button.neutral.hoverBackground')};
      }
      .p-button-neutral:not(:disabled):active {
        background: ${dt('button.neutral.activeBackground')};
      }
      .p-button-text.p-button-neutral {
        background: transparent;
        border-color: transparent;
        color: ${dt('button.text.neutral.color')};
      }
      .p-button-text.p-button-neutral:not(:disabled):hover {
        background: ${dt('button.text.neutral.hoverBackground')};
        color: ${dt('button.text.neutral.color')};
      }
      .p-button-text.p-button-neutral:not(:disabled):active {
        background: ${dt('button.text.neutral.activeBackground')};
        color: ${dt('button.text.neutral.color')};
      }
    `;
  },
} as const;
