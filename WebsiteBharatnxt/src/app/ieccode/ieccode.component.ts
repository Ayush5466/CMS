import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-ieccode',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './ieccode.component.html',
  styleUrl: './ieccode.component.scss'
})
export class IeccodeComponent {

}
