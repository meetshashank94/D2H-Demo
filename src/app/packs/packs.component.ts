import { Component, OnInit, OnChanges } from '@angular/core';
import { Observable } from 'rxjs';
import { UntypedFormBuilder, Validators, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { Store } from '@ngrx/store';

import { ChannelPack } from './../models/channelPack';
import { IndividualChannels } from './../models/individualChannels';
import { AdditionalServices } from './../models/additionalServices';

import { D2hState } from '../store/d2h.state';
import * as D2hActions from '../store/d2h.actions';
import { selectAccountBalance, selectSubscribedPack, selectSubscribedChannels, selectSubscribedServices } from '../store/d2h.selectors';

import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-packs',
  templateUrl: './packs.component.html',
  styleUrls: ['./packs.component.scss']
})
export class PacksComponent implements OnInit, OnChanges {

  accountBalance$: Observable<number>;
  subscribedPack$: Observable<{ basePack: string; duration: number } | null>;
  subscribedChannels$: Observable<IndividualChannels[]>;
  subscribedServices$: Observable<AdditionalServices[]>;

  presentAccountBalance: number;
  packageCost: number;
  combinedPackCost: number;
  subscriptionForm: UntypedFormGroup;
  basePackObj: ChannelPack;
  channelsAdded: UntypedFormControl;
  servicesAdded: UntypedFormControl;

  channelPacks: ChannelPack[] = [
    { id: 'Silver', viewValue: ['Zee', 'Sony', 'Star Plus'], price: 50 },
    { id: 'Gold', viewValue: ['Animal Planet', 'The History Channel', 'Cartoon Network', 'Discovery', 'NatGeo'], price: 100 }
  ];

  channels: IndividualChannels[] = [
    { id: 0, viewValue: 'Zee', price: 10 },
    { id: 1, viewValue: 'Sony', price: 15 },
    { id: 2, viewValue: 'Star Plus', price: 20 },
    { id: 4, viewValue: 'Discovery', price: 10 },
    { id: 5, viewValue: 'NatGeo', price: 20 }
  ];

  services: AdditionalServices[] = [
    { id: 0, viewValue: 'Photography 101', price: 200 },
    { id: 1, viewValue: 'Cooking 101', price: 100 }
  ];


  constructor(private formBuilder: UntypedFormBuilder,
    private store: Store<{ d2h: D2hState }>,
    private toastrService: ToastrService) {

    this.accountBalance$ = this.store.select(selectAccountBalance);
    this.subscribedPack$ = this.store.select(selectSubscribedPack);
    this.subscribedChannels$ = this.store.select(selectSubscribedChannels);
    this.subscribedServices$ = this.store.select(selectSubscribedServices);

    this.accountBalance$.subscribe(balance => {
      this.presentAccountBalance = balance;
    });

    this.subscriptionForm = this.formBuilder.group({
      basePack: ['', [Validators.required]],
      duration: ['', [Validators.required]]
    });

  }

  ngOnChanges(): void {

    this.subscriptionForm.controls.basePack.valueChanges.subscribe(val => {
      this.combinedPackCost = 0;

      if (val) {

        this.basePackObj = this.channelPacks.find(o => o.id === val);

        if (this.subscriptionForm.controls.duration.value >= 3) {

          this.combinedPackCost = (this.combinedPackCost + this.basePackObj.price) * this.subscriptionForm.controls.duration.value;

          this.packageCost = this.combinedPackCost - this.calculateDiscount(10, this.combinedPackCost);
        }
        else {

          this.combinedPackCost = (this.combinedPackCost + this.basePackObj.price) * this.subscriptionForm.controls.duration.value;

          this.packageCost = this.combinedPackCost;
        }
      }
    });

    this.subscriptionForm.controls.duration.valueChanges.subscribe(val => {
      this.combinedPackCost = 0;

      if (val >= 3) {

        this.combinedPackCost = (this.combinedPackCost + this.basePackObj.price) * val;

        this.packageCost = this.combinedPackCost - this.calculateDiscount(10, this.combinedPackCost);
      }
      else {

        this.combinedPackCost = (this.combinedPackCost + this.basePackObj.price) * val;
        this.packageCost = this.combinedPackCost;
      }
    });
  }

  ngOnInit() {
    this.combinedPackCost = 0;
    this.channelsAdded = new UntypedFormControl([], Validators.required);
    this.servicesAdded = new UntypedFormControl([], Validators.required);

    this.ngOnChanges();
  }


  calculateDiscount(discount: number, combinedPackCost: number) {

    return combinedPackCost * discount / 100;

  }

  saveSubscription() {
    if (this.subscriptionForm.valid) {
      if (this.packageCost > this.presentAccountBalance) {
        this.toastrService.error('You do not have enough funds. Kindly recharge your account.');
        this.subscriptionForm.reset();
      }
      else {
        const formData = this.subscriptionForm.getRawValue();
        this.store.dispatch(D2hActions.subscribePack({
          basePack: formData.basePack,
          duration: formData.duration,
          cost: this.packageCost
        }));
        this.toastrService.info('Updated account balance is INR ' + (this.presentAccountBalance - this.packageCost) + '.');
        this.toastrService.success(formData.basePack + ' Channel pack subscribed for a duration of ' + formData.duration + ' month/s. An Email and SMS has been sent successfully.');
        this.subscriptionForm.reset();
      }

    }
  }

  addChannels() {
    const channelsFoundInForm: IndividualChannels[] = [];
    let channelsCost = 0;

    let individualChannelsInForm = this.channelsAdded.value.replace(/\s/g, '');
    individualChannelsInForm = individualChannelsInForm.split(',');

    individualChannelsInForm.forEach((element: string) => {
      this.channels.forEach(channel => {
        if (channel.viewValue.toLowerCase().replace(/\s/g, '') === element.toLowerCase()) {
          channelsFoundInForm.push(channel);
        }
      });
    });

    this.subscribedPack$.subscribe(pack => {
      if (pack != null) {
        if (channelsFoundInForm.length !== individualChannelsInForm.length) {
          this.toastrService.error('Enter correct channel name.');
        }
        else {
          channelsFoundInForm.forEach(channel => {
            channelsCost += channel.price;
          });
          if (this.presentAccountBalance < channelsCost) {
            this.channelsAdded.setValue([]);
            this.toastrService.error('You do not have enough funds. Kindly recharge your account.');
          }
          else {
            this.store.dispatch(D2hActions.addChannels({ channels: channelsFoundInForm, cost: channelsCost }));
            this.channelsAdded.setValue([]);
            this.toastrService.info('Updated account balance is INR ' + (this.presentAccountBalance - channelsCost) + '.');
            this.toastrService.success('Additional Channels have added successfully.');
          }
        }
      }
      else {
        this.toastrService.error('Subscribe to a Channel pack first.');
        this.channelsAdded.setValue([]);
      }
    }).unsubscribe();
  }

  addServices() {
    const servicesFoundInForm: AdditionalServices[] = [];
    let servicesCost = 0;

    let additionalServicesInForm = this.servicesAdded.value.replace(/\s/g, '');
    additionalServicesInForm = additionalServicesInForm.split(',');

    additionalServicesInForm.forEach((element: string) => {
      this.services.forEach(service => {
        if (service.viewValue.toLowerCase().replace(/\s/g, '') === element.toLowerCase()) {
          servicesFoundInForm.push(service);
        }
      });
    });

    this.subscribedPack$.subscribe(pack => {
      if (pack != null) {
        if (servicesFoundInForm.length !== additionalServicesInForm.length) {
          this.toastrService.error('Enter correct service name.');
        }
        else {
          servicesFoundInForm.forEach(service => {
            servicesCost += service.price;
          });
          if (this.presentAccountBalance < servicesCost) {
            this.servicesAdded.setValue([]);
            this.toastrService.error('You do not have enough funds. Kindly recharge your account.');
          }
          else {
            this.store.dispatch(D2hActions.addServices({ services: servicesFoundInForm, cost: servicesCost }));
            this.servicesAdded.setValue([]);
            this.toastrService.info('Updated account balance is INR ' + (this.presentAccountBalance - servicesCost) + '.');
            this.toastrService.success('Additional Services have been added successfully.');
          }
        }
      }
      else {
        this.toastrService.error('Subscribe to a Channel pack first.');
        this.servicesAdded.setValue([]);
      }
    }).unsubscribe();
  }

}
