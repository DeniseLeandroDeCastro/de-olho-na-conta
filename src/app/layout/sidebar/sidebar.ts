import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {
  readonly menuItemSelected = output<void>();

  readonly menuItems = [
    { label: 'Visão geral', icon: 'dashboard', route: '/' },
    { label: 'Movimentações', icon: 'swap_horiz', route: '/transactions' },
    { label: 'Receitas', icon: 'trending_up', route: '/income' },
    { label: 'Despesas', icon: 'trending_down', route: '/expenses' },
    { label: 'Categorias', icon: 'category', route: '/categories' },
    { label: 'Configurações', icon: 'settings', route: '/settings' },
  ];
}
