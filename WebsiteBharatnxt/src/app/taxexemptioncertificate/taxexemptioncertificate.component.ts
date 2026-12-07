import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-taxexemptioncertificate',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './taxexemptioncertificate.component.html',
  styleUrl: './taxexemptioncertificate.component.scss'
})
export class TaxexemptioncertificateComponent {

}
