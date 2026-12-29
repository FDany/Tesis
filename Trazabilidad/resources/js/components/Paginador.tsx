import React from 'react';
import { router } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Esta interfaz refleja la estructura exacta que Laravel envía desde el backend
export interface PaginacionData {
    from: number | null;    //número del primer elemento mostrado en la página actual
    to: number | null;      //número del último elemento mostrado
    total: number;          //cantidad total de elementos disponibles
    current_page: number;   //número de la página actual
    last_page: number;      //número de la última página
    prev_page_url: string | null;
    next_page_url: string | null;
    links: {
        url: string | null;
        label: string;
        active: boolean
    }[];
}

interface PaginacionProps {
    pagination: PaginacionData;
}

export default function Paginacion({
    pagination,
}: PaginacionProps) {
    // Si no hay datos, no renderizamos el paginador
    if (pagination.last_page <= 1)
        return null;

    // const TAMANIO_VENTANA = 5;

    // const inicio = Math.max(
    //     1,
    //     Math.min(
    //         pagination.current_page - Math.floor(TAMANIO_VENTANA / 2),
    //         pagination.last_page - TAMANIO_VENTANA + 1,
    //     ),
    // );
    // const fin = Math.min(pagination.last_page, inicio + TAMANIO_VENTANA - 1);

    // const paginasVisibles = Array.from(
    //     { length: fin - inicio + 1 },
    //     (_, i) => inicio + i,
    // );

    const { current_page, last_page, links } = pagination;
    const DELTA = 1; // Páginas vecinas a cada lado de la actual

    // Busca la URL por el número de página en lugar de por índice
    const obtenerUrl = (pagina: number): string | null =>
        links.find((link) => link.label === String(pagina))?.url ?? null;

    // Arma la secuencia: primera, ..., anterior, actual, siguiente, ..., última
    const items: (number | 'ellipsis-start' | 'ellipsis-end')[] = [];

    const inicioRango = Math.max(2, current_page - DELTA);
    const finRango = Math.min(last_page - 1, current_page + DELTA);

    items.push(1);

    if (inicioRango > 2) {
        items.push('ellipsis-start');
    }

    for (let i = inicioRango; i <= finRango; i++) {
        items.push(i);
    }

    if (finRango < last_page - 1) {
        items.push('ellipsis-end');
    }

    items.push(last_page);

    return (
        <div className="bg-muted px-6 py-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Información de Registros */}
            <p className="text-sm text-muted-foreground text-center sm:text-left">
                Mostrando{' '}
                <span className="font-semibold text-foreground">
                    {pagination.to ?? 0}
                </span>
                {' de '}
                <span className="font-semibold text-foreground">
                    {pagination.total}
                </span>
                {' registros'}
            </p>

            {/* Botones de Navegación */}
            <div className="flex items-center gap-4">
                {/* Botón Anterior */}
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={!pagination.prev_page_url}
                    onClick={() =>
                        pagination.prev_page_url && router.get(pagination.prev_page_url)
                    }
                    aria-label="Página anterior"
                >
                    <ChevronLeft className="w-4 h-4" />
                </Button>

                {/* Números de página */}
                <div className="hidden sm:flex items-center gap-1">
                    {items.map((item) => {
                        if (typeof item === 'string') {
                            return (
                                <span
                                    key={item}
                                    className="px-1.5 text-muted-foreground select-none"
                                >
                                    …
                                </span>
                            );
                        }

                        const url = obtenerUrl(item);
                        const esActual = item === current_page;

                        return (
                            <Button
                                key={item}
                                type="button"
                                variant={esActual ? 'default' : 'outline'}
                                size="sm"
                                disabled={!url || esActual}
                                onClick={() => url && router.get(url)}
                                className="min-w-8"
                                aria-current={esActual ? 'page' : undefined}
                            >
                                {item}
                            </Button>
                        );
                    })}
                </div>

                {/* Botón Siguiente */}
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={!pagination.next_page_url}
                    onClick={() => 
                        pagination.next_page_url && router.get(pagination.next_page_url)
                    }
                    aria-label="Página siguiente"
                >
                    <ChevronRight className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}