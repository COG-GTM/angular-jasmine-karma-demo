import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'app-add-item',
    templateUrl: './add-item.component.html',
    styleUrls: ['./add-item.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MatFormField, MatLabel, MatInput, MatButton, MatIcon]
})
export class AddItemComponent implements OnInit {
   private fb = inject(UntypedFormBuilder);

   form: UntypedFormGroup;

   ngOnInit(): void {
      this.formInit();
   }

   formInit() {
      this.form = this.fb.group({
         name: ['', Validators.required],
         description: ['', Validators.required],
         price: ['', Validators.required],
      });
   }

   saveItem() {
      console.info('saveItem');
   }

   /*
   setForm(){
      this.employeeDetail.controls["name"].setValue(this.employee.name);
      this.employeeDetail.controls["surname"].setValue(this.employee.surname);
      this.employeeDetail.controls["companyEmail"].setValue(this.employee.companyEmail);
      this.employeeDetail.controls["personalEmail"].setValue(this.employee.personalEmail);
      this.employeeDetail.controls["address"].setValue(this.employee.address);
      this.employeeDetail.controls["englishLevel"].setValue(this.employee.englishLevel);
   }
   */
}
