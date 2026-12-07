import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-fssailicense',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './fssailicense.component.html',
  styleUrl: './fssailicense.component.scss'
})
export class FssailicenseComponent {

}
