import { createFeatureSelector, createSelector } from '@ngrx/store';
import { D2hState } from './d2h.state';

export const selectD2hState = createFeatureSelector<D2hState>('d2h');

export const selectAccountBalance = createSelector(
  selectD2hState,
  (state) => state.accountBalance
);

export const selectSubscribedPack = createSelector(
  selectD2hState,
  (state) => state.subscribedPack
);

export const selectSubscribedChannels = createSelector(
  selectD2hState,
  (state) => state.subscribedChannels
);

export const selectSubscribedServices = createSelector(
  selectD2hState,
  (state) => state.subscribedServices
);
