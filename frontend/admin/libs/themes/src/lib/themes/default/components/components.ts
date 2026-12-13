import { ComponentsDesignTokens } from '@primeuix/themes/types';
import { breadcrumb } from './breadcrumb';
import { button } from './button';
import { dialog } from './dialog';
import { divider } from './divider';
import { message } from './message';
import { timeline } from './timeline';

export const components: ComponentsDesignTokens = {
  breadcrumb,
  button,
  timeline,
  dialog,
  divider,
  message,
} as const;
