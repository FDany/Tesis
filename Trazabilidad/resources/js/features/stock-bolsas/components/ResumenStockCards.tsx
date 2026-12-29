import { Package } from 'lucide-react';
import { useMemo } from 'react';
import type { AgruparPorOption, StockBolsaItem } from '../types/stockBolsa';

interface ResumenStockCardsProps {
    stock: StockBolsaItem[];
    agruparPor: AgruparPorOption;
}

interface GrupoDetalle {
    key: string;
    label: string;
    color?: string;
    cantidad: number;
}

interface GrupoCard {
    key: string;
    titulo: string;
    color?: string;
    total: number;
    detalles: GrupoDetalle[];
}

export function ResumenStockCards({
    stock,
    agruparPor,
}: ResumenStockCardsProps) {
    const grupos = useMemo<GrupoCard[]>(() => {
        const map = new Map<string, GrupoCard>();

        for (const item of stock) {
            let groupKey: string;
            let titulo: string;
            let groupColor: string | undefined;
            let detalleKey: string;
            let detalleLabel: string;
            let detalleColor: string | undefined;

            if (agruparPor === 'tamanio') {
                groupKey = String(item.tamanio_id ?? 'sin-tamanio');
                titulo = item.tamanio_nombre;
                groupColor = undefined;

                detalleKey = String(item.corriente_id ?? 'sin-corriente');
                detalleLabel = item.corriente_nombre;
                detalleColor = item.corriente_color;
            } else if (agruparPor === 'color') {
                groupKey = item.corriente_color.toLowerCase();
                titulo = item.corriente_color.toUpperCase();
                groupColor = item.corriente_color;

                detalleKey = `${item.corriente_id ?? 'sin'}-${item.tamanio_id ?? 'sin'}`;
                detalleLabel = `${item.corriente_nombre} · ${item.tamanio_nombre}`;
                detalleColor = undefined;
            } else {
                // 'corriente' (por defecto)
                groupKey = String(item.corriente_id ?? 'sin-corriente');
                titulo = item.corriente_nombre;
                groupColor = item.corriente_color;

                detalleKey = String(item.tamanio_id ?? 'sin-tamanio');
                detalleLabel = item.tamanio_nombre;
                detalleColor = undefined;
            }

            if (!map.has(groupKey)) {
                map.set(groupKey, {
                    key: groupKey,
                    titulo,
                    color: groupColor,
                    total: 0,
                    detalles: [],
                });
            }

            const grupo = map.get(groupKey)!;
            grupo.total += item.cantidad;

            const existente = grupo.detalles.find((d) => d.key === detalleKey);
            if (existente) {
                existente.cantidad += item.cantidad;
            } else {
                grupo.detalles.push({
                    key: detalleKey,
                    label: detalleLabel,
                    color: detalleColor,
                    cantidad: item.cantidad,
                });
            }
        }

        return Array.from(map.values()).sort((a, b) =>
            a.titulo.localeCompare(b.titulo, 'es'),
        );
    }, [stock, agruparPor]);

    if (grupos.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
                <Package className="mb-3 size-8 text-muted-foreground/60" />
                <p className="text-sm font-medium text-foreground">
                    No hay bolsas disponibles para los filtros aplicados
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                    Probá limpiar o cambiar los filtros para ver el stock actual.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {grupos.map((grupo) => (
                <div
                    key={grupo.key}
                    className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs"
                >
                    <div>
                        <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                            <div className="flex min-w-0 items-center gap-2">
                                {grupo.color && (
                                    <span
                                        className="size-3 shrink-0 rounded-full border border-border"
                                        style={{
                                            backgroundColor: grupo.color,
                                        }}
                                    />
                                )}
                                <h3 className="truncate text-sm font-semibold text-foreground">
                                    {grupo.titulo}
                                </h3>
                            </div>
                            <span className="shrink-0 text-lg font-bold text-foreground tabular-nums">
                                {grupo.total.toLocaleString('es-AR')}
                            </span>
                        </div>

                        <ul className="mt-3 flex flex-col gap-2">
                            {grupo.detalles.map((detalle) => (
                                <li
                                    key={detalle.key}
                                    className="flex items-center justify-between gap-2 text-sm"
                                >
                                    <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                                        {detalle.color && (
                                            <span
                                                className="size-2 shrink-0 rounded-full border border-border"
                                                style={{
                                                    backgroundColor:
                                                        detalle.color,
                                                }}
                                            />
                                        )}
                                        <span className="truncate">
                                            {detalle.label}
                                        </span>
                                    </span>
                                    <span className="shrink-0 font-medium text-foreground tabular-nums">
                                        {detalle.cantidad.toLocaleString(
                                            'es-AR',
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            ))}
        </div>
    );
}
