import { colorMixWithTransparent } from '../../../../utils';

export const adminPrivileges = {
  default: {
    bg: colorMixWithTransparent('{customPrimitive.color.brandBlue.700}', 0.15),
    borderColor: colorMixWithTransparent('{customPrimitive.color.brandBlue.300}', 0.5),
    color: '{customPrimitive.color.brandBlue.300}',
  },
  superAdmin: {
    bg: colorMixWithTransparent('#E9C0FF', 0.15),
    borderColor: colorMixWithTransparent('#E9C0FF', 0.5),
    color: '#E9C0FF',
  },
  owner: {
    bg: colorMixWithTransparent('#FFD970', 0.15),
    borderColor: colorMixWithTransparent('#FFD970', 0.5),
    color: '#FFD970',
  },
};
