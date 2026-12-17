import {fireEvent, render, screen} from '@testing-library/react';
import '../../i18n/i18n';
import {PasswordField} from './PasswordField';
import {TextArea} from './TextArea';
import {TextField} from './TextField';

test('labels the input and marks it required', () => {
  render(<TextField label="Username" required />);

  expect(screen.getByRole('textbox', {name: 'Username'})).toBeRequired();
});

test('marks the input invalid and describes it with the error', () => {
  render(<TextField label="Username" error="The field is mandatory" />);

  const input = screen.getByRole('textbox', {name: 'Username'});
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription('The field is mandatory');
});

test('is valid and has no description without an error', () => {
  render(<TextArea label="Description" />);

  const textarea = screen.getByRole('textbox', {name: 'Description'});
  expect(textarea).toBeValid();
  expect(textarea).not.toHaveAttribute('aria-describedby');
});

test('shows and hides the password', () => {
  render(<PasswordField label="Password" />);
  const input = screen.getByLabelText('Password');
  expect(input).toHaveAttribute('type', 'password');

  fireEvent.click(screen.getByRole('button', {name: 'Show password'}));
  expect(input).toHaveAttribute('type', 'text');

  fireEvent.click(screen.getByRole('button', {name: 'Hide password'}));
  expect(input).toHaveAttribute('type', 'password');
});
