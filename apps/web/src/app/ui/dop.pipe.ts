import { Pipe, type PipeTransform } from '@angular/core';
import { formatDop } from '../core/money';

/** Formato de pesos: RD$3,400. */
@Pipe({ name: 'dop' })
export class DopPipe implements PipeTransform {
  transform(value: number): string {
    return formatDop(value);
  }
}
