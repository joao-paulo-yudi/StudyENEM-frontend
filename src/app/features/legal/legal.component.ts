import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { CookieConsentService, LEGAL, LEGAL_DOCS, LegalDoc } from '../../core/legal';
import { StudentService } from '../../core/student.service';

/**
 * Documentos legais: Política de Privacidade, Termos de Uso, Política de Cookies e
 * a página "Sobre" (identificação do projeto). Rota pública, acessível também sem login.
 */
@Component({
  selector: 'app-legal',
  standalone: true,
  imports: [RouterLink, NgTemplateOutlet],
  templateUrl: './legal.component.html',
  styleUrl: './legal.component.css',
})
export class LegalComponent {
  private route = inject(ActivatedRoute);
  readonly student = inject(StudentService);
  readonly cookies = inject(CookieConsentService);

  readonly LEGAL = LEGAL;
  readonly docs = LEGAL_DOCS;

  readonly doc = toSignal(
    this.route.paramMap.pipe(map(p => (LEGAL_DOCS.some(d => d.slug === p.get('doc')) ? p.get('doc') : 'privacidade') as LegalDoc)),
    { initialValue: 'privacidade' as LegalDoc },
  );

  get title() { return LEGAL_DOCS.find(d => d.slug === this.doc())!.title; }
  get authors() { return LEGAL.authors.join(' e '); }
}
