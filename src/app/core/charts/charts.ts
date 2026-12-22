import { ChartData, ChartOptions } from 'chart.js';
import { AreaPerformanceDto, AttemptSummaryDto, SkillTimelinePointDto } from '../models';
import { AREA_LIST } from '../utils/areas';
import { attemptLabel } from '../utils/format';

// Mesmas cores dos tokens de styles.css: laranja da marca (--orange), marinho (--navy),
// grade (--line) e texto secundário (--muted).
const ORANGE = '#F26B3A';
const NAVY = '#0F1B3D';
const GRID = '#E9EBF2';
const MUTED = '#5B6478';
const FONT = { family: 'Inter Variable, Inter, system-ui, sans-serif', size: 11 } as const;

/** Entrada dos gráficos: a linha cresce a partir da base. */
const ANIMATION = { duration: 900, easing: 'easeOutQuart' } as const;
/**
 * Só a altura anima. Sem isto o Chart.js também anima a posição horizontal dos pontos a partir da borda
 * esquerda, e a linha aparece espremida num canto antes de se espalhar.
 */
const ANIMATIONS = { x: { duration: 0 } } as const;

/** Preenchimento liso e translúcido sob a linha. */
const ORANGE_FILL = 'rgba(242, 107, 58, 0.12)';

export type EvolutionMetric = 'percentage' | 'tri';

function fmtShort(s: string): string {
  return new Date(s).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}
function fmtLong(s: string): string {
  return new Date(s).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

/** Tooltip base com a identidade visual do app. */
const tooltipStyle = {
  backgroundColor: NAVY,
  titleColor: '#fff',
  bodyColor: '#D5DAE8',
  titleFont: { ...FONT, size: 12, weight: 600 },
  bodyFont: { ...FONT, size: 12 },
  padding: 10,
  cornerRadius: 10,
  caretSize: 5,
} as const;

/**
 * Aproveitamento geral ao longo dos simulados.
 * `attempts` deve vir em ordem cronológica (do mais antigo ao mais recente).
 */
export function buildEvolutionChart(attempts: AttemptSummaryDto[]): {
  data: ChartData<'line'>;
  options: ChartOptions<'line'>;
} {
  const data: ChartData<'line'> = {
    labels: attempts.map(a => fmtShort(a.date)),
    datasets: [{
      label: 'Aproveitamento',
      data: attempts.map(a => Math.round(a.percentage)),
      borderColor: ORANGE,
      backgroundColor: ORANGE_FILL,
      fill: true,
      // Monotônica: a curva nunca passa acima ou abaixo dos valores reais (nada de "-5%").
      cubicInterpolationMode: 'monotone',
      borderWidth: 3,
      pointRadius: 4,
      pointHoverRadius: 7,
      pointBackgroundColor: '#fff',
      pointBorderColor: ORANGE,
      pointBorderWidth: 2.5,
      pointHoverBackgroundColor: ORANGE,
    }],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: ANIMATION,
    animations: ANIMATIONS,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipStyle,
        displayColors: false,
        callbacks: {
          title: (items) => fmtLong(attempts[items[0].dataIndex].date),
          label: (item) => {
            const a = attempts[item.dataIndex];
            const lines = [`Aproveitamento: ${Math.round(a.percentage)}%`, `${a.correct}/${a.total} acertos · ${attemptLabel(a)}`];
            if (a.triAverage != null) lines.push(`Nota TRI média: ${Math.round(a.triAverage)}`);
            return lines;
          },
        },
      },
    },
    scales: {
      y: {
        min: 0, max: 100,
        ticks: { stepSize: 25, color: MUTED, font: FONT, callback: (v) => `${v}%` },
        grid: { color: GRID },
        border: { display: false },
      },
      x: {
        ticks: { color: MUTED, font: FONT },
        grid: { display: false },
        border: { display: false },
      },
    },
  };

  return { data, options };
}

/**
 * Evolução temporal por área do conhecimento (métrica iii): aproveitamento (%) ou nota TRI,
 * um traço por área. Simulados que não incluem a área ficam como lacuna na linha.
 */
export function buildAreaEvolutionChart(attempts: AttemptSummaryDto[], metric: EvolutionMetric): {
  data: ChartData<'line'>;
  options: ChartOptions<'line'>;
} {
  const data: ChartData<'line'> = {
    labels: attempts.map(a => fmtShort(a.date)),
    datasets: AREA_LIST.map(cfg => ({
      label: cfg.short,
      data: attempts.map(a => {
        const r = a.byArea.find(x => x.areaCode === cfg.code);
        if (!r) return null;
        return metric === 'tri' ? (r.tri ? Math.round(r.tri.score) : null) : Math.round(r.percentage);
      }),
      borderColor: cfg.color,
      backgroundColor: cfg.color,
      spanGaps: true,
      cubicInterpolationMode: 'monotone',
      borderWidth: 2.5,
      pointRadius: 3,
      pointHoverRadius: 6,
      pointBackgroundColor: '#fff',
      pointBorderWidth: 2,
    })),
  };

  const unit = metric === 'tri' ? '' : '%';
  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: ANIMATION,
    animations: ANIMATIONS,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, pointStyle: 'circle', color: MUTED, font: FONT, padding: 14 } },
      tooltip: {
        ...tooltipStyle,
        callbacks: {
          title: (items) => fmtLong(attempts[items[0].dataIndex].date),
          label: (item) => `${item.dataset.label}: ${item.formattedValue}${unit}`,
        },
      },
    },
    scales: {
      y: metric === 'tri'
        ? { suggestedMin: 350, suggestedMax: 800, ticks: { color: MUTED, font: FONT }, grid: { color: GRID }, border: { display: false } }
        : { min: 0, max: 100, ticks: { stepSize: 25, color: MUTED, font: FONT, callback: (v) => `${v}%` }, grid: { color: GRID }, border: { display: false } },
      x: { ticks: { color: MUTED, font: FONT }, grid: { display: false }, border: { display: false } },
    },
  };

  return { data, options };
}

/** Radar do aproveitamento por área do conhecimento. */
export function buildAreaRadarChart(byArea: AreaPerformanceDto[]): {
  data: ChartData<'radar'>;
  options: ChartOptions<'radar'>;
} {
  const perArea = AREA_LIST.map(cfg => {
    const found = byArea.find(b => b.areaCode === cfg.code);
    return { short: cfg.short, pct: found ? Math.round(found.percentage) : 0 };
  });

  const data: ChartData<'radar'> = {
    labels: perArea.map(a => a.short),
    datasets: [{
      label: 'Aproveitamento',
      data: perArea.map(a => a.pct),
      borderColor: ORANGE,
      backgroundColor: 'rgba(242, 107, 58, 0.18)',
      borderWidth: 2.5,
      pointRadius: 4,
      pointHoverRadius: 7,
      pointBackgroundColor: '#fff',
      pointBorderColor: ORANGE,
      pointBorderWidth: 2.5,
    }],
  };

  const options: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: ANIMATION,
    animations: ANIMATIONS,
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipStyle,
        displayColors: false,
        callbacks: { label: (item) => `${item.label}: ${item.formattedValue}%` },
      },
    },
    scales: {
      r: {
        min: 0, max: 100,
        ticks: { stepSize: 25, color: MUTED, font: { ...FONT, size: 9 }, backdropColor: 'transparent', showLabelBackdrop: false },
        grid: { color: GRID },
        angleLines: { color: GRID },
        pointLabels: { color: MUTED, font: FONT },
      },
    },
  };

  return { data, options };
}

/** Cores das séries de habilidades: distinguíveis entre si e das cores das áreas. */
const SKILL_COLORS = ['#C2410C', '#2F6BFF', '#7C5CFF', '#12A26B', '#8A5A00', '#B03A82'];

/**
 * Evolução do diagnóstico de habilidades: diferença, em pontos percentuais, entre os acertos observados e os
 * esperados pela TRI em cada momento do histórico. Zero é "o esperado para o seu nível"; abaixo de zero, a
 * habilidade rende menos do que o seu nível prevê.
 */
export function buildSkillTimelineChart(timeline: SkillTimelinePointDto[], skills: { code: string; name: string }[]): {
  data: ChartData<'line'>;
  options: ChartOptions<'line'>;
} {
  const data: ChartData<'line'> = {
    labels: timeline.map(p => fmtShort(p.date)),
    datasets: skills.map((skill, i) => {
      const color = SKILL_COLORS[i % SKILL_COLORS.length];
      return {
        label: skill.name,
        data: timeline.map(p => {
          const gap = p.gap[skill.code];
          return gap == null ? null : Math.round(gap);
        }),
        borderColor: color,
        backgroundColor: color,
        spanGaps: true,
        cubicInterpolationMode: 'monotone' as const,
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: '#fff',
        pointBorderWidth: 2,
      };
    }),
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: ANIMATION,
    animations: ANIMATIONS,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, pointStyle: 'circle', color: MUTED, font: FONT, padding: 14 } },
      tooltip: {
        ...tooltipStyle,
        callbacks: {
          title: (items) => fmtLong(timeline[items[0].dataIndex].date),
          label: (item) => {
            const v = Number(item.raw);
            return `${item.dataset.label}: ${v > 0 ? '+' : ''}${v} p.p. em relação ao esperado`;
          },
        },
      },
    },
    scales: {
      y: {
        suggestedMin: -30, suggestedMax: 30,
        ticks: { color: MUTED, font: FONT, callback: (v) => `${Number(v) > 0 ? '+' : ''}${v}` },
        // A linha do zero (o esperado) fica mais forte que o resto da grade.
        grid: { color: (ctx) => ctx.tick.value === 0 ? NAVY : GRID, lineWidth: (ctx) => ctx.tick.value === 0 ? 1.5 : 1 },
        border: { display: false },
        title: { display: true, text: 'p.p. vs. esperado', color: MUTED, font: FONT },
      },
      x: { ticks: { color: MUTED, font: FONT }, grid: { display: false }, border: { display: false } },
    },
  };

  return { data, options };
}
