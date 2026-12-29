import type { TipoBolsa } from '@/features/tipos-bolsa';
import type { Tamanio } from '@/features/tamanios';

export type AgruparPorOption = 'corriente' | 'tamanio' | 'color';

export type TipoBolsaOption = Pick<TipoBolsa, 'id' | 'tipo_residuo' | 'color'>;
export type TamanioOption = Pick<Tamanio, 'id' | 'nombre'>;

export interface StockBolsaItem {
    corriente_id: number | null;
    corriente_nombre: string;
    corriente_color: string;
    tamanio_id: number | null;
    tamanio_nombre: string;
    cantidad: number;
}

export interface StockBolsasFilters {
    agrupar_por?: AgruparPorOption;
    remito: string;
    corriente_residuo_id: string;
    tamanio_id: string;
    fecha_recepcion: string;
    [key: string]: string | number | null | undefined;
}

export interface StockRemitoItem {
    id: number;
    numero_remito: string;
    fecha_recepcion: string;
    corriente_nombre: string;
    corriente_color: string;
    tamanio_nombre: string;
    disponibles: number;
    total_recibidas: number;
}
