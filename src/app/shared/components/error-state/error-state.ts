import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  imports: [],
  templateUrl: './error-state.html',
  styleUrl: './error-state.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorState {
  readonly image = input.required<string>();
  readonly message = input.required<string>();
  readonly buttonLabel = input('Tentar novamente');

  readonly retry = output<void>();
}
