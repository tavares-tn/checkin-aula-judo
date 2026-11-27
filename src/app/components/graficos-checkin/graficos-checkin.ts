import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import Chart from 'chart.js/auto';
import { AlunoService } from '../../services/aluno-service';
import { AulaService } from '../../services/aula-service';
import { CheckinService } from '../../services/checkin-service';

@Component({
  selector: 'app-graficos-checkin',
  styleUrl: './graficos-checkin.css',
  templateUrl: './graficos-checkin.html',
})
export class GraficosCheckin implements AfterViewInit, OnDestroy {
  @ViewChild('grafico') private canvas!: ElementRef<HTMLCanvasElement>;

  private readonly plataforma = inject(PLATFORM_ID);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly alunoService = inject(AlunoService);
  private readonly aulaService = inject(AulaService);
  private readonly checkinService = inject(CheckinService);
  private grafico?: Chart<'bar'>;

  readonly carregando = signal(true);
  readonly erro = signal('');
  readonly totalAulas = signal(0);

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.plataforma)) {
      void this.carregarDados();
    }
  }

  ngOnDestroy(): void {
    this.grafico?.destroy();
  }

  private async carregarDados(): Promise<void> {
    try {
      await Promise.all([
        this.alunoService.carregarAlunos(),
        this.aulaService.carregarAulas(),
        this.checkinService.carregarCheckins(),
      ]);

      const aulas = this.aulaService.aulas();
      const checkins = this.checkinService.checkins();
  
      const quantidades = aulas.map(
        (aula) =>
          new Set(
            checkins
              .filter((checkin) => checkin.aulaId === aula.id)
              .map((checkin) => checkin.alunoId),
          ).size,
      );

      this.totalAulas.set(aulas.length);
      if (aulas.length > 0) {
        this.carregando.set(false);
        this.changeDetector.detectChanges();

        this.grafico = new Chart(this.canvas.nativeElement, {
          type: 'bar',
          data: {
            labels: aulas.map((aula) => `${aula.tema}`),
            datasets: [
              {
                label: 'Alunos',
                data: quantidades,
                backgroundColor: 'rgba(13, 110, 253, 0.65)',
                borderColor: 'rgb(13, 110, 253)',
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Quantidade de alunos',
                },
                ticks: {
                  precision: 0,
                },
              },
              x: {
                title: {
                  display: true,
                  text: 'Aula',
                },
              },
            },
          },
        });
      }
    } catch {
      this.erro.set('Não foi possível carregar os dados do gráfico. Tente atualizar a página.');
    } finally {
      this.carregando.set(false);
    }
  }
}
