import { createAction, props } from '@ngrx/store';
import { IndividualChannels } from '../models/individualChannels';
import { AdditionalServices } from '../models/additionalServices';

export const recharge = createAction(
  '[Account] Recharge',
  props<{ amount: number }>()
);

export const subscribePack = createAction(
  '[Packs] Subscribe Pack',
  props<{ basePack: string; duration: number; cost: number }>()
);

export const addChannels = createAction(
  '[Packs] Add Channels',
  props<{ channels: IndividualChannels[]; cost: number }>()
);

export const addServices = createAction(
  '[Packs] Add Services',
  props<{ services: AdditionalServices[]; cost: number }>()
);
