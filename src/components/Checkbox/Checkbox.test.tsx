import {fireEvent, render, screen} from '@testing-library/react';
import {Checkbox} from './Checkbox';

test('takes its name from the visible label', () => {
  const onChange = jest.fn();
  render(
    <Checkbox checked={false} onChange={onChange}>
      Mark as completed
    </Checkbox>
  );

  fireEvent.click(screen.getByText('Mark as completed'));

  expect(onChange).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('checkbox', {name: 'Mark as completed'})).not.toBeChecked();
});

test('can be named by aria-label alone', () => {
  render(<Checkbox aria-label="Complete Lunch with Eddie" defaultChecked />);

  expect(screen.getByRole('checkbox', {name: 'Complete Lunch with Eddie'})).toBeChecked();
});
