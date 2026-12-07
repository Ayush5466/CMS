import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-trademarkregistration',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './trademarkregistration.component.html',
  styleUrl: './trademarkregistration.component.scss'
})
export class TrademarkregistrationComponent {

}
