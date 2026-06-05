import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import { D2hState } from '../store/d2h.state';
import { recharge } from '../store/d2h.actions';
import { selectAccountBalance } from '../store/d2h.selectors';

import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
  styleUrls: ['./account.component.scss']
})
export class AccountComponent implements OnInit {

  accountBalance$: Observable<number>;
  rechargeAmount: number;

  constructor(private store: Store<{ d2h: D2hState }>,
    private toastrService: ToastrService) {
    this.accountBalance$ = this.store.select(selectAccountBalance);
  }

  ngOnInit() {
    this.rechargeAmount = 500;
  }

  updateBalance() {
    this.store.dispatch(recharge({ amount: +this.rechargeAmount }));
    this.toastrService.success('Account recharged successfully by INR ' + this.rechargeAmount + '.');
  }

  onlyNumber(event: KeyboardEvent) {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && charCode < 48 || charCode > 57) {
      return false;
    }
    return true;
  }

}
