import {render} from '@testing-library/react';
import GlobalStyle from './GlobalStyles';

test('exposes the design tokens as CSS variables named as in the prototype', () => {
  const {container} = render(<GlobalStyle />);
  const css = container.querySelector('style')!.textContent;

  expect(css).toContain('--fill-brand-hover: #0043CE;');
  expect(css).toContain('--text-danger: #B71C1C;');
  expect(css).toContain('--fs-small: 14px;');
  expect(css).toContain('--fs-caption: 12px;');
  expect(css).toContain('--fw-alt: 500;');
  expect(css).toContain('--radius-button: 100px;');
});
