import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { CommonModule } from '@angular/common';

interface BranchAddress {
  branchName: string;
  line1: string;
  line2: string;
  cityStatePin: string;
}

@Component({
  selector: 'app-contactus',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './contactus.component.html',
  styleUrl: './contactus.component.scss'
})
export class ContactusComponent {
  phoneNumber = '+91-8595555756';
  emailAddress = 'info@bharatnxtwave.com';

  branches: BranchAddress[] = [
    {
      branchName: 'Noida Branch',
      line1: 'Ground floor, H-77, H Block',
      line2: 'Sector 63, Noida',
      cityStatePin: 'Uttar Pradesh - 201309'
    },
    {
      branchName: 'Jaipur Branch',
      line1: '303, Third Floor, Shree G D Tower',
      line2: 'Plot NO 3/99, Neel Kanth Colony, Ajmer Road',
      cityStatePin: 'Jaipur - 302021'
    }
  ];
}

