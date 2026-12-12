import { Directive, ElementRef, effect, inject, input } from '@angular/core';
import katex from 'katex';
@Directive({selector:'[appMath]'})
export class MathRenderer {
  readonly appMath=input.required<string>();
  private readonly element=inject(ElementRef<HTMLElement>);
  constructor(){effect(()=>{katex.render(this.appMath(),this.element.nativeElement,{displayMode:true,throwOnError:false,trust:false,strict:'ignore'});});}
}
