import { Service, signal, computed, inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';

export const SECTIONS = [
  'hero', 'about', 'skills', 'experience', 'projects', 'achievements', 'contact',
] as const;

export type Section = (typeof SECTIONS)[number];
export type NavDirection = 'left' | 'right';

export const SECTION_SPACING = 20;
export const SECTION_POSITIONS: Record<number, number> = Object.fromEntries(
  SECTIONS.map((_, i) => [i, i * SECTION_SPACING])
);

const MODE_STORAGE_KEY = 'portfolio-3d-mode';

@Service()
export class GameStateService {
  private readonly router = inject(Router);

  readonly currentSectionIndex = signal<number>(0);
  readonly isMoving            = signal<boolean>(false);
  readonly scrollX             = signal<number>(0);
  readonly lastDirection       = signal<NavDirection>('right');

  // 👈 NUEVO — interruptor maestro del modo 3D, con memoria en localStorage
  readonly is3DEnabled = signal<boolean>(this.readStoredPreference());

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => e.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  readonly isGameRoute = computed(() => !this.currentUrl().startsWith('/projects/'));

  readonly currentSection  = computed(() => SECTIONS[this.currentSectionIndex()]);
  readonly isFirstSection  = computed(() => this.currentSectionIndex() === 0);
  readonly isLastSection   = computed(() => this.currentSectionIndex() === SECTIONS.length - 1);
  readonly totalSections   = SECTIONS.length;
  readonly targetCameraX   = computed(() => SECTION_POSITIONS[this.currentSectionIndex()]);

  goToSection(index: number): void {
    if (index < 0 || index >= SECTIONS.length) return;
    if (this.isMoving()) return;
    this.currentSectionIndex.set(index);
    this.scrollX.set(SECTION_POSITIONS[index]);
  }

  nextSection(): void {
    if (this.isLastSection()) return;
    this.goToSection(this.currentSectionIndex() + 1);
  }

  prevSection(): void {
    if (this.isFirstSection()) return;
    this.goToSection(this.currentSectionIndex() - 1);
  }

  // ─── NUEVO — toggle del modo 3D ────────────────────────────────────
  toggle3D(): void {
    const next = !this.is3DEnabled();
    this.is3DEnabled.set(next);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // localStorage puede fallar en navegación privada — no es crítico, seguimos igual
    }
  }

  private readStoredPreference(): boolean {
    try {
      const stored = localStorage.getItem(MODE_STORAGE_KEY);
      return stored === null ? true : stored === '1'; // por defecto: 3D activado
    } catch {
      return true;
    }
  }
}
