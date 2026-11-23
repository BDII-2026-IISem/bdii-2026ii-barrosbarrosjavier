import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * Aura con la paleta de HornoRaíz: primario ámbar tostado (botones, foco,
 * selección) y superficies stone (cálidas) en lugar de slate (frías).
 */
const palette = (name: string) =>
  Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => [n, `{${name}.${n}}`]),
  );

export const HornoRaizPreset = definePreset(Aura, {
  semantic: {
    primary: palette('amber'),
    colorScheme: {
      light: {
        surface: { 0: '#ffffff', ...palette('stone') },
        primary: {
          color: '{amber.700}',
          contrastColor: '#ffffff',
          hoverColor: '{amber.800}',
          activeColor: '{amber.900}',
        },
        highlight: {
          background: '{amber.50}',
          focusBackground: '{amber.100}',
          color: '{amber.900}',
          focusColor: '{amber.950}',
        },
      },
    },
  },
});
