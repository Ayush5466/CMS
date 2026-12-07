import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-gedregistration',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './gedregistration.component.html',
  styleUrl: './gedregistration.component.scss'
})
export class GedregistrationComponent {

}
