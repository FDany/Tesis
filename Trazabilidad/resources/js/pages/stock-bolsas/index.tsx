import { Head, Link } from '@inertiajs/react';
import { Boxes, Layers, Search, X } from 'lucide-react';
import { useState } from 'react';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    type AgruparPorOption,
    type TipoBolsaOption,
    ResumenStockCards,
    type StockBolsaItem,
    type StockBolsasFilters,
    type StockRemitoItem,
    type TamanioOption,
} from '@/features/stock-bolsas';
import { useTableFilters } from '@/hooks/use-table-filters';

interface Props {
    stock: StockBolsaItem[];
    totalDisponible: number;
    remitosEncontrados: StockRemitoItem[];
    filtros: StockBolsasFilters;
    corrientesResiduo: TipoBolsaOption[];
    tamanios: TamanioOption[];
}

export default function StockBolsasIndex({
    stock,
    totalDisponible,
    remitosEncontrados,
    filtros: serverFilters,
    corrientesResiduo,
    tamanios,
}: Props) {
    const { filters, setFilter, clearFilters, hasActiveFilters } =
        useTableFilters<StockBolsasFilters>({
            url: '/stock-bolsas',
            initialFilters: serverFilters,
            searchKey: 'remito',
        });

    const [agruparPor, setAgruparPor] = useState<AgruparPorOption>(
        serverFilters.agrupar_por ?? 'corriente',
    );
    const [modoVista, setModoVista] = useState<'categoria' | 'remito'>(
        serverFilters.remito ? 'remito' : 'categoria',
    );

    const cambiarModo = (nuevoModo: 'categoria' | 'remito') => {
        if (nuevoModo === modoVista) return;
        setModoVista(nuevoModo);
        clearFilters();
    };

    return (
        <>
            <Head title="Stock de Bolsas" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Stock de Bolsas Vacías
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Cantidades de bolsas en estado disponible listas
                            para entregar a los servicios.
                        </p>
                    </div>

                    {/* Selector de modo */}
                    <div className="flex w-fit items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
                        <Button
                            type="button"
                            variant={
                                modoVista === 'categoria' ? 'default' : 'ghost'
                            }
                            size="sm"
                            onClick={() => cambiarModo('categoria')}
                        >
                            Por categoría
                        </Button>
                        <Button
                            type="button"
                            variant={
                                modoVista === 'remito' ? 'default' : 'ghost'
                            }
                            size="sm"
                            onClick={() => cambiarModo('remito')}
                        >
                            Por remito de origen
                        </Button>
                    </div>
                </div>

                {/* Tarjetas de resumen (solo en modo Por categoría) */}
                {modoVista === 'categoria' && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Total disponible"
                            value={totalDisponible.toLocaleString('es-AR')}
                            subtitle="Listas para entregar"
                            icon={Boxes}
                            variant="success"
                        />
                        <StatCard
                            title="Combinaciones activas"
                            value={stock.length}
                            subtitle="Corriente y tamaño con stock"
                            icon={Layers}
                            variant="default"
                        />
                    </div>
                )}

                {/* Barra de filtros contextual según modo */}
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-xs">
                    {modoVista === 'categoria' ? (
                        <>
                            <Select
                                value={agruparPor}
                                onValueChange={(val: AgruparPorOption) =>
                                    setAgruparPor(val)
                                }
                            >
                                <SelectTrigger className="h-9 w-full bg-background sm:w-45">
                                    <SelectValue placeholder="Agrupar por" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="corriente">
                                        Agrupar: Corriente
                                    </SelectItem>
                                    <SelectItem value="tamanio">
                                        Agrupar: Tamaño
                                    </SelectItem>
                                    <SelectItem value="color">
                                        Agrupar: Color
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                value={filters.corriente_residuo_id || 'TODOS'}
                                onValueChange={(val) =>
                                    setFilter('corriente_residuo_id',val)
                                }
                            >
                                <SelectTrigger className="h-9 w-full bg-background sm:w-48">
                                    <SelectValue placeholder="Corriente" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="TODOS">
                                        Todas las corrientes
                                    </SelectItem>
                                    {corrientesResiduo.map((c) => (
                                        <SelectItem
                                            key={c.id}
                                            value={String(c.id)}
                                        >
                                            <span className="flex items-center gap-2">
                                                <span
                                                    className="size-2.5 rounded-full border border-border"
                                                    style={{
                                                        backgroundColor:
                                                            c.color,
                                                    }}
                                                />
                                                {c.tipo_residuo}
                                            </span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={filters.tamanio_id || 'TODOS'}
                                onValueChange={(val) =>
                                    setFilter('tamanio_id', val)
                                }
                            >
                                <SelectTrigger className="h-9 w-full bg-background sm:w-42.5">
                                    <SelectValue placeholder="Tamaño" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="TODOS">Todos los tamaños</SelectItem>
                                    {tamanios.map((t) => (
                                        <SelectItem
                                            key={t.id}
                                            value={String(t.id)}
                                        >
                                            {t.nombre}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </>
                    ) : (
                        <div className="relative w-full sm:w-72">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Buscar por N° o ID de remito..."
                                value={filters.remito || ''}
                                onChange={(e) =>
                                    setFilter('remito',e.target.value)
                                }
                                className="h-9 bg-background pl-9"
                                autoFocus
                            />
                        </div>
                    )}

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => clearFilters()}
                            className="h-9 gap-1.5 border-dashed"
                        >
                            <X className="size-4" />
                            Limpiar
                        </Button>
                    )}
                </div>

                {/* Contenido según modo */}
                {modoVista === 'categoria' ? (
                    <ResumenStockCards stock={stock} agruparPor={agruparPor} />
                ) : !filters.remito?.trim() ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
                        <Search className="mb-3 size-8 text-muted-foreground/60" />
                        <p className="text-sm font-medium text-foreground">
                            Ingresá un N° o ID de remito
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Vas a ver su corriente, tamaño, fecha de recepción y
                            cuántas bolsas siguen disponibles.
                        </p>
                    </div>
                ) : remitosEncontrados.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
                        <Boxes className="mb-3 size-8 text-muted-foreground/60" />
                        <p className="text-sm font-medium text-foreground">
                            No se encontró ningún remito para &ldquo;
                            {filters.remito}&rdquo;
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {remitosEncontrados.map((remito) => (
                            <div
                                key={remito.id}
                                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center"
                            >
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-base font-semibold text-foreground">
                                            Remito #{remito.numero_remito}
                                        </h3>
                                        <span className="text-xs text-muted-foreground">
                                            Recibido el {remito.fecha_recepcion}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <span
                                            className="size-2.5 shrink-0 rounded-full border border-border"
                                            style={{
                                                backgroundColor:
                                                    remito.corriente_color,
                                            }}
                                        />
                                        <span>{remito.corriente_nombre}</span>
                                        <span>·</span>
                                        <span>{remito.tamanio_nombre}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-5 sm:border-l sm:border-border sm:pl-5">
                                    <div className="flex flex-col sm:items-end">
                                        <div className="flex items-baseline gap-1.5">
                                            <span className="text-2xl font-bold text-foreground tabular-nums">
                                                {remito.disponibles.toLocaleString('es-AR')}
                                            </span>
                                            <span className="text-sm font-medium text-muted-foreground tabular-nums">
                                                / {remito.total_recibidas.toLocaleString('es-AR')}
                                            </span>
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            bolsas disponibles
                                        </span>
                                    </div>

                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={`/remitos-recepcion/${remito.id}`}>
                                            Ver remito
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

StockBolsasIndex.layout = {
    breadcrumbs: [
        { title: 'Inicio', href: '/dashboard' },
        { title: 'Stock de Bolsas', href: '/stock-bolsas' },
    ],
};
