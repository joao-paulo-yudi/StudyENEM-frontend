import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';

/** Leva o foco ao elemento assim que ele aparece (ex.: botão seguro de um diálogo). */
@Directive({ selector: '[appAutofocus]', standalone: true })
export class AutofocusDirective implements AfterViewInit {
  private el = inject(ElementRef<HTMLElement>);
  ngAfterViewInit() { setTimeout(() => this.el.nativeElement.focus()); }
}
