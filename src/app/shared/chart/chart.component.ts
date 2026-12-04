import {
  Component, ElementRef, Input, AfterViewInit, OnChanges, OnDestroy,
  SimpleChanges, ViewChild,
} from '@angular/core';
import { Chart, ChartConfiguration, ChartData, ChartOptions, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

/**
 * Wrapper standalone reutilizável sobre Chart.js.
 * Recebe tipo, dados e opções; cria, atualiza e destrói a instância do gráfico
 * conforme o ciclo de vida do componente. Os gráficos são interativos por padrão
 * (tooltips/hover do próprio Chart.js).
 */
@Component({
  selector: 'app-chart',
  standalone: true,
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.css',
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: ChartType = 'line';
  @Input({ required: true }) data!: ChartData;
  @Input() options: ChartOptions = {};
  /**
   * Descrição para leitores de tela. Sem ela, o componente resume os dados do gráfico
   * em texto (série: rótulo = valor), já que o canvas em si não é lido.
   */
  @Input() label?: string;

  get ariaLabel(): string {
    if (this.label) return this.label;
    const labels = (this.data?.labels ?? []) as unknown[];
    const series = (this.data?.datasets ?? []).map(ds => {
      const values = (ds.data as unknown[]).slice(0, 20).map((v, i) => {
        const value = typeof v === 'number' ? Math.round(v * 10) / 10 : (v as any)?.y ?? v;
        return labels[i] != null ? `${labels[i]}: ${value}` : `${value}`;
      });
      return `${ds.label ?? 'Série'} — ${values.join('; ')}`;
    });
    return series.length ? `Gráfico. ${series.join('. ')}.` : 'Gráfico sem dados.';
  }

  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private viewReady = false;

  ngAfterViewInit() {
    this.viewReady = true;
    this.render();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!this.viewReady) return;
    // Atualiza os dados in-place quando apenas eles mudam (mantém animação);
    // recria a instância quando o tipo do gráfico muda.
    if (this.chart && changes['data'] && !changes['type']) {
      this.chart.data = this.data;
      if (changes['options']) this.chart.options = this.options;
      this.chart.update();
    } else {
      this.render();
    }
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  private render() {
    if (!this.data) return;
    this.chart?.destroy();
    const config: ChartConfiguration = {
      type: this.type,
      data: this.data,
      options: this.options,
    };
    this.chart = new Chart(this.canvasRef.nativeElement, config);
  }
}
