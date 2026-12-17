import {canSubmit, isFormDirty} from './form';

const saved = {title: 'Lunch with Eddie', description: ''};

describe('isFormDirty', () => {
  test('is false for the saved values', () => {
    expect(isFormDirty({...saved}, saved)).toBe(false);
  });

  test('is true once a field changes', () => {
    expect(isFormDirty({...saved, title: 'Lunch with Isabelle'}, saved)).toBe(true);
    expect(isFormDirty({...saved, description: 'At noon'}, saved)).toBe(true);
  });

  test('ignores whitespace around the values', () => {
    expect(isFormDirty({title: ' Lunch with Eddie  ', description: '\n'}, saved)).toBe(false);
  });

  test('counts whitespace inside a value', () => {
    expect(isFormDirty({...saved, title: 'Lunch  with Eddie'}, saved)).toBe(true);
  });
});

describe('canSubmit', () => {
  const blank = {title: '', description: ''};

  test('is false until a required field is filled in', () => {
    expect(canSubmit(blank, blank, ['title'])).toBe(false);
    expect(canSubmit({...blank, description: 'At noon'}, blank, ['title'])).toBe(false);
    expect(canSubmit({...blank, title: 'Buy milk'}, blank, ['title'])).toBe(true);
  });

  test('takes a required field of only whitespace as empty', () => {
    expect(canSubmit({title: '   ', description: 'At noon'}, saved, ['title'])).toBe(false);
  });

  test('is false for valid values that equal the saved ones', () => {
    expect(canSubmit({...saved}, saved, ['title'])).toBe(false);
    expect(canSubmit({...saved, title: 'Lunch with Eddie '}, saved, ['title'])).toBe(false);
  });

  test('is true for valid values that differ from the saved ones', () => {
    expect(canSubmit({...saved, description: 'At noon'}, saved, ['title'])).toBe(true);
  });
});
