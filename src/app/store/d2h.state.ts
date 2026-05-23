import { ChannelPack } from '../models/channelPack';
import { IndividualChannels } from '../models/individualChannels';
import { AdditionalServices } from '../models/additionalServices';

export interface D2hState {
  accountBalance: number;
  subscribedPack: { basePack: string; duration: number } | null;
  subscribedChannels: IndividualChannels[];
  subscribedServices: AdditionalServices[];
}

export const initialD2hState: D2hState = {
  accountBalance: 100,
  subscribedPack: null,
  subscribedChannels: [],
  subscribedServices: []
};
