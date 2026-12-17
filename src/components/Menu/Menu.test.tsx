import {fireEvent, render, screen} from '@testing-library/react';
import {Menu} from './Menu';

const onComplete = jest.fn();
const onEdit = jest.fn();
const onDelete = jest.fn();

function renderMenu(onRowClick = jest.fn()) {
  render(
    <div onClick={onRowClick}>
      <Menu
        label="More actions"
        items={[
          {label: 'Complete', onSelect: onComplete},
          {label: 'Edit', onSelect: onEdit},
          {label: 'Delete', onSelect: onDelete, danger: true},
        ]}
      />
      <button type="button">Elsewhere</button>
    </div>
  );
  return screen.getByRole('button', {name: 'More actions'});
}

beforeEach(() => jest.clearAllMocks());

test('opens on click and focuses the first item', () => {
  const trigger = renderMenu();
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();

  fireEvent.click(trigger);

  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('menu', {name: 'More actions'})).toBeInTheDocument();
  expect(screen.getByRole('menuitem', {name: 'Complete'})).toHaveFocus();
});

test('moves focus with the arrow keys, Home and End, wrapping around', () => {
  fireEvent.click(renderMenu());
  const menu = screen.getByRole('menu');
  const item = (name: string) => screen.getByRole('menuitem', {name});

  fireEvent.keyDown(menu, {key: 'ArrowDown'});
  expect(item('Edit')).toHaveFocus();
  fireEvent.keyDown(menu, {key: 'End'});
  expect(item('Delete')).toHaveFocus();
  fireEvent.keyDown(menu, {key: 'ArrowDown'});
  expect(item('Complete')).toHaveFocus();
  fireEvent.keyDown(menu, {key: 'ArrowUp'});
  expect(item('Delete')).toHaveFocus();
  fireEvent.keyDown(menu, {key: 'Home'});
  expect(item('Complete')).toHaveFocus();
});

test('closes on Escape and returns focus to the trigger', () => {
  const trigger = renderMenu();
  fireEvent.click(trigger);

  fireEvent.keyDown(screen.getByRole('menu'), {key: 'Escape'});

  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

test('closes on Tab', () => {
  fireEvent.click(renderMenu());

  fireEvent.keyDown(screen.getByRole('menu'), {key: 'Tab'});

  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
});

test('closes on a click outside', () => {
  fireEvent.click(renderMenu());

  fireEvent.pointerDown(screen.getByRole('button', {name: 'Elsewhere'}));

  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
});

test('runs the selected action, closes and returns focus to the trigger', () => {
  const trigger = renderMenu();
  fireEvent.click(trigger);

  fireEvent.click(screen.getByRole('menuitem', {name: 'Delete'}));

  expect(onDelete).toHaveBeenCalledTimes(1);
  expect(onComplete).not.toHaveBeenCalled();
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

test('does not pass its clicks to a clickable row around it', () => {
  const onRowClick = jest.fn();
  fireEvent.click(renderMenu(onRowClick));
  fireEvent.click(screen.getByRole('menuitem', {name: 'Edit'}));

  expect(onEdit).toHaveBeenCalledTimes(1);
  expect(onRowClick).not.toHaveBeenCalled();
});
