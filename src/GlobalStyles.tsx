/**
 * GlobalStyle
 *
 * Design tokens as CSS custom properties, plus a plain CSS reset and base styles, rendered once
 * as a <style> element. Components read the tokens with var(--…) in their CSS Modules.
 */
import {colors, fontFamily, fontSizes, fontWeights, monoFontFamily, radii} from './theme/tokens';

const kebabCase = (name: string) => name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

/** Named as in the prototype, e.g. colors.fill.brandHover is --fill-brand-hover. */
const colorVariables = Object.entries(colors).flatMap(([group, values]) =>
  Object.entries(values).map(([name, value]): [string, string] => [
    `${group}-${kebabCase(name)}`,
    value,
  ])
);

const variables: [string, string | number][] = [
  ...colorVariables,
  ['fs-h1', fontSizes.heading[1]],
  ['fs-h2', fontSizes.heading[2]],
  ['fs-h3', fontSizes.heading[3]],
  ['fs-base', fontSizes.text.base],
  ['fs-small', fontSizes.text.small],
  ['fs-caption', fontSizes.text.caption],
  ['fw-h1', fontWeights.heading[1]],
  ['fw-h2', fontWeights.heading[2]],
  ['fw-h3', fontWeights.heading[3]],
  ['fw-base', fontWeights.text.base],
  ['fw-alt', fontWeights.text.alternative],
  ['radius-button', radii.button],
  ['font', fontFamily],
  ['mono', monoFontFamily],
];

const css = `
  :root {
    ${variables.map(([name, value]) => `--${name}: ${value};`).join('\n    ')}
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  html, body, div, span, applet, object, iframe,
   h1, h2, h3, h4, h5, h6, p, blockquote, pre,
   a, abbr, acronym, address, big, cite, code,
   del, dfn, em, img, ins, kbd, q, s, samp,
   small, strike, strong, sub, sup, tt, var,
   b, u, i, center,
   dl, dt, dd, ol, ul, li,
   fieldset, form, label, legend,
   table, caption, tbody, tfoot, thead, tr, th, td,
   article, aside, canvas, details, embed,
   figure, figcaption, footer, header, hgroup,
   menu, nav, output, ruby, section, summary,
   time, mark, audio, video {
     margin: 0;
     padding: 0;
     border: 0;
     font-size: 100%;
     font: inherit;
     vertical-align: baseline;
   }
   html, body, #root{
    height: 100%;
  }

   a {
     text-decoration: none;
   }
   /* HTML5 display-role reset for older browsers */
   article, aside, details, figcaption, figure,
   footer, header, hgroup, menu, nav, section {
     display: block;
   }
   ol, ul {
     list-style: none;
   }
   blockquote, q {
     quotes: none;
   }
   blockquote:before, blockquote:after,
   q:before, q:after {
     content: '';
     content: none;
   }
   table {
     border-collapse: collapse;
     border-spacing: 0;
   }

   /* Form controls do not inherit the page font by default. */
   button, input, textarea {
     font: inherit;
     color: inherit;
   }

   body {
     background-color: var(--fill-gray);
     color: var(--text-primary);
     font: var(--fw-base) var(--fs-base) / 1.5 var(--font);
   }

   /* Every page has one h1, styled the same, as in the prototype. */
   h1 {
     min-width: 0;
     font-size: var(--fs-h3);
     font-weight: var(--fw-h1);
     overflow-wrap: anywhere;
   }
 `;

export default function GlobalStyle() {
  return <style>{css}</style>;
}
