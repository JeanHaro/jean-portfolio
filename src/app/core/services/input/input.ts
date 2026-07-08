import { Service, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { GameStateService, SECTION_POSITIONS } from '@core/services/game-state/game-state';
import { CharacterMovementService } from '@core/services/character-movement/character-movement';
import { CharacterService } from '@core/services/character/character';

export type InputDirection = 'left' | 'right';

@Service()
export class InputService implements OnDestroy {
  private readonly platformId        = inject(PLATFORM_ID);
  private readonly gameState         = inject(GameStateService);
  private readonly characterMovement = inject(CharacterMovementService);
  private readonly character         = inject(CharacterService); // 👈 NUEVO

  private touchStartX = 0;
  private readonly SWIPE_THRESHOLD = 50;

  private readonly onKeyDown    = this.handleKeyDown.bind(this);
  private readonly onTouchStart = this.handleTouchStart.bind(this);
  private readonly onTouchEnd   = this.handleTouchEnd.bind(this);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.bindEvents();
  }

  private bindEvents(): void {
    window.addEventListener('keydown',    this.onKeyDown);
    window.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchend',   this.onTouchEnd,   { passive: true });
  }

  private unbindEvents(): void {
    window.removeEventListener('keydown',    this.onKeyDown);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchend',   this.onTouchEnd);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (!this.gameState.isGameRoute()) return;
    if (this.isTypingInFormField(e.target)) return;

    const is3D = this.gameState.is3DEnabled();

    switch (e.key) {
      case 'ArrowRight': case 'd': case 'D':
        e.preventDefault();
        if (is3D) this.characterMovement.step('right');
        else this.simpleNext();
        break;
      case 'ArrowLeft': case 'a': case 'A':
        e.preventDefault();
        if (is3D) this.characterMovement.step('left');
        else this.simplePrev();
        break;
      case 'ArrowUp': case 'w': case 'W':
        if (is3D) { e.preventDefault(); this.characterMovement.step('up'); }
        break;
      case 'ArrowDown': case 's': case 'S':
        if (is3D) { e.preventDefault(); this.characterMovement.step('down'); }
        break;
    }
  }

  private isTypingInFormField(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  // ─── Mobile — swipe salta de sección directo, reposiciona síncrono ─
  private handleTouchStart(e: TouchEvent): void {
    this.touchStartX = e.touches[0].clientX;
  }

  private handleTouchEnd(e: TouchEvent): void {
    if (!this.gameState.isGameRoute()) return;
    if (this.gameState.isMoving()) return;

    const deltaX = e.changedTouches[0].clientX - this.touchStartX;
    if (Math.abs(deltaX) < this.SWIPE_THRESHOLD) return;

    const dir = deltaX < 0 ? 'right' : 'left';

    if (!this.gameState.is3DEnabled()) {
      // modo simple: swipe cambia de sección directo, sin carro
      if (dir === 'right') this.simpleNext();
      else this.simplePrev();
      return;
    }

    const swipeDistance = Math.min(Math.abs(deltaX) / 15, 10);
    this.characterMovement.step(dir, swipeDistance);
  }

  // navegación directa con un pequeño "cooldown" para que no se disparen varias secciones de golpe
  private simpleNext(): void {
    if (this.gameState.isMoving()) return;
    this.gameState.nextSection();
    this.gameState.isMoving.set(true);
    setTimeout(() => this.gameState.isMoving.set(false), 350);
  }

  private simplePrev(): void {
    if (this.gameState.isMoving()) return;
    this.gameState.prevSection();
    this.gameState.isMoving.set(true); 
    setTimeout(() => this.gameState.isMoving.set(false), 350);
  }

  ngOnDestroy(): void {
    this.unbindEvents();
  }
}
