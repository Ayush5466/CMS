import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-gemcertificate',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './gemcertificate.component.html',
  styleUrl: './gemcertificate.component.scss'
})
export class GemcertificateComponent {

}
