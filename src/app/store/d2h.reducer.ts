import { createReducer, on } from '@ngrx/store';
import { initialD2hState } from './d2h.state';
import * as D2hActions from './d2h.actions';

export const d2hReducer = createReducer(
  initialD2hState,

  on(D2hActions.recharge, (state, { amount }) => ({
    ...state,
    accountBalance: state.accountBalance + amount
  })),

  on(D2hActions.subscribePack, (state, { basePack, duration, cost }) => ({
    ...state,
    accountBalance: state.accountBalance - cost,
    subscribedPack: { basePack, duration }
  })),

  on(D2hActions.addChannels, (state, { channels, cost }) => ({
    ...state,
    accountBalance: state.accountBalance - cost,
    subscribedChannels: [...state.subscribedChannels, ...channels]
  })),

  on(D2hActions.addServices, (state, { services, cost }) => ({
    ...state,
    accountBalance: state.accountBalance - cost,
    subscribedServices: [...state.subscribedServices, ...services]
  }))
);
