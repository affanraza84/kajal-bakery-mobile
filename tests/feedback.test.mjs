import test from 'node:test';
import assert from 'node:assert/strict';

import { ApiClientError } from '../src/services/api/errors.ts';
import { toast, useUiStore } from '../src/stores/uiStore.ts';
import {
  getFeedbackErrorMessage,
  NETWORK_ERROR_MESSAGE,
} from '../src/utils/feedbackError.ts';

test('toast queue supports success, error, warning, info and caps at 3 visible', () => {
  useUiStore.getState().clearToasts();

  toast.success('Chocolate Truffle added to cart.');
  toast.info('Syncing cart...');
  toast.warning('Please select a delivery address.');
  toast.error('Unable to connect. Please try again.');

  const toasts = useUiStore.getState().toasts;
  assert.equal(toasts.length, 3);
  assert.equal(toasts[0].type, 'info');
  assert.equal(toasts[1].type, 'warning');
  assert.equal(toasts[2].type, 'error');
});

test('toast deduplicates rapid identical notifications', () => {
  useUiStore.getState().clearToasts();

  const id1 = toast.success('Cart updated successfully.');
  const id2 = toast.success('Cart updated successfully.');

  assert.equal(id1, id2);
  assert.equal(useUiStore.getState().toasts.length, 1);
});

test('dismissToast removes only the targeted toast', () => {
  useUiStore.getState().clearToasts();

  const id1 = toast.success('Address saved successfully.');
  const id2 = toast.info('Default address updated.');

  useUiStore.getState().dismissToast(id1);
  const remaining = useUiStore.getState().toasts;
  assert.equal(remaining.length, 1);
  assert.equal(remaining[0].id, id2);
});

test('getFeedbackErrorMessage normalizes network and timeout errors', () => {
  const networkErr = new ApiClientError({
    code: 'NETWORK_ERROR',
    message: 'Unable to reach the server.',
    status: 0,
    isNetworkError: true,
  });
  const timeoutErr = new ApiClientError({
    code: 'TIMEOUT_ERROR',
    message: 'Request timed out.',
    status: 408,
    isTimeout: true,
  });
  const apiErr = new ApiClientError({
    code: 'VALIDATION_ERROR',
    message: 'Product is out of stock.',
    status: 400,
  });

  assert.equal(getFeedbackErrorMessage(networkErr), NETWORK_ERROR_MESSAGE);
  assert.equal(getFeedbackErrorMessage(timeoutErr), NETWORK_ERROR_MESSAGE);
  assert.equal(getFeedbackErrorMessage(apiErr), 'Product is out of stock.');
});
