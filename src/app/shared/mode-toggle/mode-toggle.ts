import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { GameStateService } from '@core/services/game-state/game-state';

@Component({
  selector: 'app-mode-toggle',
  templateUrl: './mode-toggle.html',
  styleUrl: './mode-toggle.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModeToggleComponent {
  readonly gameState = inject(GameStateService);

  toggle(): void {
    this.gameState.toggle3D();
  }
}
