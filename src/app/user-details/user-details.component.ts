import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, Validators, UntypedFormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';

import { D2hState } from '../store/d2h.state';
import { selectAccountBalance } from '../store/d2h.selectors';

import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss']
})
export class UserDetailsComponent implements OnInit {

  userDetailForm: UntypedFormGroup;
  accountBalance$: Observable<number>;

  constructor(private formBuilder: UntypedFormBuilder,
    private store: Store<{ d2h: D2hState }>,
    private toastrService: ToastrService
  ) {

    this.accountBalance$ = this.store.select(selectAccountBalance);

    this.userDetailForm = this.formBuilder.group({
      email: ['john@example.com', [Validators.required, Validators.email]],
      mobile: ['9999999999', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit() {

  }

  saveUserDetails() {
    if (this.userDetailForm.valid) {
      this.toastrService.success('Email and phone has been updated succesfully.');
      this.userDetailForm.reset();
    }
  }

}
