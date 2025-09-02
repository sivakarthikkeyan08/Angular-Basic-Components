// import { Directive, ElementRef, HostListener, Input, Renderer2 } from '@angular/core';

// @Directive({
//   selector: '[appTooltip]'
// })
// export class TooltipDirective {
//   @Input('appTooltip') tooltipText!: string; // text passed from template
//   private tooltip!: HTMLElement;

//   constructor(private el: ElementRef, private renderer: Renderer2) {}

//   @HostListener('mouseenter') onMouseEnter() {
//     // highlight component
    
//     this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', '#fff9c4'); // light yellow
//     this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1.05)');
//     this.renderer.setStyle(this.el.nativeElement, 'transition', 'all 0.2s ease');
//     this.renderer.setStyle(this.el.nativeElement, 'borderRadius', '6px');

//     // create tooltip bubble
//     this.tooltip = this.renderer.createElement('span');
//     this.tooltip.innerText = this.tooltipText;
//     this.renderer.addClass(this.tooltip, 'custom-tooltip');
//     this.renderer.appendChild(document.body, this.tooltip);

//     // position tooltip
//     const rect = this.el.nativeElement.getBoundingClientRect();
//     this.renderer.setStyle(this.tooltip, 'position', 'fixed');
//     this.renderer.setStyle(this.tooltip, 'top', `${rect.top - 35}px`);
//     this.renderer.setStyle(this.tooltip, 'left', `${rect.left}px`);
//   }

//   @HostListener('mouseleave') onMouseLeave() {
//     // remove highlight
//     this.renderer.removeStyle(this.el.nativeElement, 'backgroundColor');
//     this.renderer.removeStyle(this.el.nativeElement, 'transform');

//     // remove tooltip
//     if (this.tooltip) {
//       this.renderer.removeChild(document.body, this.tooltip);
//     }
//   }
// }
import { Directive, ElementRef, HostListener, Input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appTooltip]'
})
export class TooltipDirective {
  @Input('appTooltip') tooltipText = '';
  private tooltipEl?: HTMLElement;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  @HostListener('mouseenter')
  show() {
    if (this.tooltipEl || !this.tooltipText?.trim()) return;

    // highlight target
    this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', '#fff9c4');
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1.03)');
    this.renderer.setStyle(this.el.nativeElement, 'transition', 'all .18s ease');
    this.renderer.setStyle(this.el.nativeElement, 'borderRadius', '8px');

    // create tooltip
    const tip = this.renderer.createElement('div');
    this.renderer.addClass(tip, 'bubble-tooltip');
    tip.textContent = this.tooltipText;

    // make sure it's measureable
    this.renderer.setStyle(tip, 'visibility', 'hidden');
    this.renderer.appendChild(document.body, tip);
    this.tooltipEl = tip;

    // position
    this.positionTooltip();

    // reveal
    this.renderer.removeStyle(tip, 'visibility');
  }

  @HostListener('mouseleave')
  hide() {
    // remove highlight
    this.renderer.removeStyle(this.el.nativeElement, 'backgroundColor');
    this.renderer.removeStyle(this.el.nativeElement, 'transform');

    if (this.tooltipEl) {
      this.renderer.removeChild(document.body, this.tooltipEl);
      this.tooltipEl = undefined;
    }
  }

  @HostListener('window:resize')
  onResize() {
    if (this.tooltipEl) this.positionTooltip();
  }

  @HostListener('window:scroll')
  onScroll() {
    if (this.tooltipEl) this.positionTooltip();
  }

  private positionTooltip() {
    if (!this.tooltipEl) return;

    const rect = this.el.nativeElement.getBoundingClientRect();
    const tip = this.tooltipEl;
    const margin = 10;

    // ensure fixed positioning
    this.renderer.setStyle(tip, 'position', 'fixed');

    const ttWidth = tip.offsetWidth;
    const ttHeight = tip.offsetHeight;

    // try above first
    let top = rect.top - ttHeight - margin;
    let pos: 'top' | 'bottom' = 'top';

    // if not enough space above, place below
    if (top < 8) {
      top = rect.bottom + margin;
      pos = 'bottom';
    }

    // center horizontally relative to target
    let left = rect.left + rect.width / 2 - ttWidth / 2;

    // clamp within viewport with small padding
    const vw = window.innerWidth;
    left = Math.max(8, Math.min(left, vw - ttWidth - 8));

    this.renderer.setStyle(tip, 'top', `${top}px`);
    this.renderer.setStyle(tip, 'left', `${left}px`);
    this.renderer.setAttribute(tip, 'data-position', pos);
    this.renderer.setStyle(tip, 'z-index', '9999');
  }
}
