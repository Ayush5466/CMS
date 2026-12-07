import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-isocertification',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './isocertification.component.html',
  styleUrl: './isocertification.component.scss'
})
export class IsocertificationComponent {

}
