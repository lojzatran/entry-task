import {fireEvent, render, screen} from '@testing-library/react';
import {ApiError} from '../../api/client';
import '../../i18n/i18n';
import {TodoForm, type TodoValues} from './TodoForm';

const saved: TodoValues = {title: 'Lunch with Eddie', description: 'At noon'};
const onSubmit = jest.fn();
const onCancel = jest.fn();

beforeEach(() => jest.clearAllMocks());

const title = () => screen.getByRole('textbox', {name: 'Task name'});
const description = () => screen.getByRole('textbox', {name: 'Description (Optional)'});
const type = (field: HTMLElement, value: string) => fireEvent.change(field, {target: {value}});

function renderCreate() {
  render(
    <TodoForm
      mode="create"
      saved={{title: '', description: ''}}
      submitting={false}
      error={null}
      onSubmit={onSubmit}
      onCancel={onCancel}
    />
  );
  return screen.getByRole('button', {name: 'Create task'});
}

function renderEdit(error: Error | null = null) {
  render(
    <TodoForm mode="edit" saved={saved} submitting={false} error={error} onSubmit={onSubmit} />
  );
  return screen.getByRole('button', {name: 'Save changes'});
}

describe('creating a task', () => {
  test('Create stays disabled until the task name is filled in', () => {
    const create = renderCreate();
    expect(create).toBeDisabled();

    type(description(), 'At noon');
    expect(create).toBeDisabled();

    type(title(), '   ');
    expect(create).toBeDisabled();

    type(title(), 'Buy milk');
    expect(create).toBeEnabled();
  });

  test('submits the trimmed values', () => {
    const create = renderCreate();
    type(title(), '  Buy milk ');
    type(description(), 'Two litres\n');

    fireEvent.click(create);

    expect(onSubmit).toHaveBeenCalledWith({title: 'Buy milk', description: 'Two litres'});
  });

  test('Cancel leaves the form', () => {
    renderCreate();

    fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('tells why a task name left empty is wrong', () => {
    renderCreate();

    fireEvent.blur(title());

    expect(title()).toHaveAccessibleDescription('The field is mandatory');
  });
});

describe('editing a task', () => {
  test('Save is enabled only while the values differ from the saved ones', () => {
    const save = renderEdit();
    expect(title()).toHaveValue('Lunch with Eddie');
    expect(save).toBeDisabled();

    type(title(), 'Lunch with Isabelle');
    expect(save).toBeEnabled();

    type(title(), 'Lunch with Eddie');
    expect(save).toBeDisabled();
  });

  test('whitespace around the values does not enable Save', () => {
    const save = renderEdit();

    type(title(), 'Lunch with Eddie ');
    type(description(), 'At noon\n\n');

    expect(save).toBeDisabled();
  });

  test('Discard changes restores the saved values', () => {
    const save = renderEdit();
    type(title(), 'Lunch with Isabelle');
    type(description(), '');

    fireEvent.click(screen.getByRole('button', {name: 'Discard changes'}));

    expect(title()).toHaveValue('Lunch with Eddie');
    expect(description()).toHaveValue('At noon');
    expect(save).toBeDisabled();
  });

  test('a disabled Save does not submit on Enter', () => {
    renderEdit();

    fireEvent.submit(title());

    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('shows why saving failed', () => {
    renderEdit(new TypeError('Failed to fetch'));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
  });

  test("shows the backend's message under the field it is about", () => {
    renderEdit(
      new ApiError({
        type: 'about:blank',
        title: 'Bad Request',
        status: 400,
        violations: [{field: 'title', message: 'Too big'}],
      })
    );

    expect(title()).toHaveAccessibleDescription('Too big');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
