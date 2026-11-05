import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  imports: [RouterLink, ButtonModule],
  selector: 'app-forbidden',
  styleUrl: './forbidden.css',
  templateUrl: './forbidden.html',
  host: { class: 'block' },
})
export class Forbidden {
  protected readonly permission = inject(ActivatedRoute).snapshot.queryParamMap.get('permission');
}
