import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-nsicregistration',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './nsicregistration.component.html',
  styleUrl: './nsicregistration.component.scss'
})
export class NsicregistrationComponent {

}
