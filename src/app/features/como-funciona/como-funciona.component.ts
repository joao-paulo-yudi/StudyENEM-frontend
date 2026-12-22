import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../core/auth/session.service';
import { IconComponent, IconName } from '../../shared/ui/icon/icon.component';

interface CycleStep { name: string; what: string; here: string; status: 'sim' | 'parcial' | 'não'; }
interface Section { id: string; title: string; }

/**
 * Página pública que explica o método da plataforma: Learning Analytics, TRI, taxonomia da BNCC, diagnóstico das
 * habilidades fundamentais (Q-matrix + resíduo da TRI), domínio por Knowledge Tracing, plano de estudos e o
 * processo de criação (Design Centrado no Usuário e as avaliações da monografia). Texto fixo, sem chamadas à API.
 */
@Component({
  selector: 'app-como-funciona',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './como-funciona.component.html',
  styleUrl: './como-funciona.component.css',
})
export class ComoFuncionaComponent {
  readonly session = inject(SessionService);

  readonly sections: Section[] = [
    { id: 'learning-analytics', title: 'Learning Analytics' },
    { id: 'ciclo', title: 'O ciclo dos dados na plataforma' },
    { id: 'tri', title: 'A nota pela TRI' },
    { id: 'bncc', title: 'Conteúdos organizados pela BNCC' },
    { id: 'habilidades', title: 'Diagnóstico das habilidades fundamentais' },
    { id: 'dominio', title: 'Domínio estimado por conteúdo' },
    { id: 'plano', title: 'Do diagnóstico ao plano de estudos' },
    { id: 'criacao', title: 'Como a plataforma foi criada' },
    { id: 'limites', title: 'O que a plataforma não faz' },
    { id: 'referencias', title: 'Referências' },
  ];

  /** Os sete processos do ciclo de Learning Analytics de Elias (2011) e como cada um aparece no EstudEnem. */
  readonly cycle: CycleStep[] = [
    { name: 'Selecionar', what: 'Decidir quais dados importam para a pergunta que se quer responder.',
      here: 'Cada resposta: questão, alternativa marcada, acerto, tempo e data. Cada questão traz área, componente curricular, objeto de conhecimento da BNCC, habilidade do INEP, parâmetros da TRI e as habilidades fundamentais que exige.', status: 'sim' },
    { name: 'Capturar', what: 'Registrar os dados de forma confiável enquanto o estudante aprende.',
      here: 'O simulado salva as respostas e o tempo por questão; nada é pedido ao estudante além de responder.', status: 'sim' },
    { name: 'Agregar e relatar', what: 'Transformar registros em indicadores e mostrá-los de forma compreensível.',
      here: 'Taxa de acerto por área, componente e conteúdo, nota pela TRI com erro-padrão, evolução, diagnóstico das habilidades e desempenho por unidade temática da BNCC, no painel Desempenho.', status: 'sim' },
    { name: 'Predizer', what: 'Estimar o que deve acontecer a seguir a partir do histórico.',
      here: 'O Knowledge Tracing estima a probabilidade de o estudante já dominar cada conteúdo, e a TRI dá a chance esperada de acerto em cada questão para o nível dele. Não há previsão de nota futura.', status: 'parcial' },
    { name: 'Usar', what: 'Converter a análise em ação.',
      here: 'O plano de estudos ordena os conteúdos pelo domínio estimado, inclui treinos das habilidades fundamentais e liga cada item a uma aula da plataforma e a um simulado daquele conteúdo.', status: 'sim' },
    { name: 'Refinar', what: 'Ajustar o próprio método a partir dos resultados.',
      here: 'O plano é recalculado a cada resposta, mas o método em si (limiares, parâmetros) é fixo e não aprende com a população de estudantes.', status: 'parcial' },
    { name: 'Compartilhar', what: 'Devolver os resultados a quem pode agir sobre eles.',
      here: 'Os dados ficam com o próprio estudante, que pode baixá-los em JSON na tela Conta e privacidade. Não há painel para professores.', status: 'parcial' },
  ];

  readonly statusIcon: Record<CycleStep['status'], IconName> = { sim: 'check', parcial: 'minus', não: 'x' };
  readonly statusLabel: Record<CycleStep['status'], string> = { sim: 'implementado', parcial: 'em parte', não: 'não implementado' };

  jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(history.state, '', `${location.pathname}#${id}`);
  }
}
