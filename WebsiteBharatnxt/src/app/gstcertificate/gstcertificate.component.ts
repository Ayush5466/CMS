import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-gstcertificate',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './gstcertificate.component.html',
  styleUrl: './gstcertificate.component.scss'
})
export class GstcertificateComponent {

}
