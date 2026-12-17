import {render, screen} from '@testing-library/react';
import {Button} from './Button';

test('is a plain button, so it does not submit a form by accident', () => {
  render(<Button>Cancel</Button>);
  expect(screen.getByRole('button', {name: 'Cancel'})).toHaveAttribute('type', 'button');
});

test('is disabled and busy while loading', () => {
  render(
    <Button type="submit" loading>
      Log in
    </Button>
  );

  const button = screen.getByRole('button', {name: 'Log in'});
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute('aria-busy', 'true');
});
