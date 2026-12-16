// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import {TextEncoder} from 'node:util';

// jsdom has no TextEncoder, and react-router needs it as soon as it is imported.
Object.assign(globalThis, {TextEncoder});
