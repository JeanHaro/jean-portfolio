import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CanvasComponent }      from './canvas/canvas';
import { LoaderComponent }      from './core/loader/loader';
import { ModeToggleComponent }  from './shared/mode-toggle/mode-toggle'; // 👈 NUEVO
import { HeroComponent }        from './features/hero/hero';
import { AboutComponent }       from './features/about/about';
import { SkillsComponent }      from './features/skills/skills';
import { ExperienceComponent }  from './features/experience/experience';
import { ProjectsComponent }    from './features/projects/projects';
import { AchievementsComponent } from './features/achievements/achievements';
import { ContactComponent }     from './features/contact/contact';

// Servicios
import { GameStateService } from '@core/services/game-state/game-state';
import { InputService } from '@core/services/input/input';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, CanvasComponent, LoaderComponent, ModeToggleComponent,
    HeroComponent, AboutComponent, SkillsComponent,
    ExperienceComponent, ProjectsComponent, AchievementsComponent, ContactComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly gameState = inject(GameStateService);
  private readonly input = inject(InputService);
}
