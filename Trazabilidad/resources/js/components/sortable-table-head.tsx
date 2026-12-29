import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TableHead } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export type SortDirection = 'asc' | 'desc';

interface SortableTableHeadProps<T extends string> {
    field: T;
    label: string;
    currentSort?: T | string | null;
    currentDirection?: SortDirection | null;
    onSort: (field: T | null, direction: SortDirection | null) => void;
    align?: 'left' | 'center' | 'right';
    className?: string;
}

export function SortableTableHead<T extends string>({
    field,
    label,
    currentSort,
    currentDirection,
    onSort,
    align = 'left',
    className,
}: SortableTableHeadProps<T>) {
    const isActive = currentSort === field && Boolean(currentDirection);

    const Icon = !isActive
        ? ArrowUpDown
        : currentDirection === 'asc'
            ? ArrowUp
            : ArrowDown;

    const handleClick = () => {
        if (!isActive) {
            onSort(field, 'asc');
            return;
        }

        if (currentDirection === 'asc') {
            onSort(field, 'desc');
            return;
        }

        // Si estaba en 'desc', vuelve al estado original (sin orden)
        onSort(null, null);
    };

    const alignClasses = {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
    };

    const buttonAlignClasses = {
        left: '-ml-2 justify-start',
        center: 'justify-center',
        right: '-mr-2 ml-auto justify-end',
    };

    return (
        <TableHead
            aria-sort={
                !isActive
                    ? 'none'
                    : currentDirection === 'asc'
                        ? 'ascending'
                        : 'descending'
            }
            className={cn(alignClasses[align], className)}
        >
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClick}
                title={`Ordenar por ${label}`}
                className={cn(
                    'h-8 gap-1.5 px-2 text-xs font-semibold tracking-wider uppercase transition-colors hover:bg-background/80 hover:text-foreground',
                    buttonAlignClasses[align],
                    isActive ? 'text-foreground' : 'text-muted-foreground',
                )}
            >
                <span>{label}</span>
                <span
                    className={cn(
                        'inline-flex shrink-0 items-center rounded border p-0.5 transition-colors',
                        isActive
                            ? 'border-primary/30 bg-primary/15 text-primary'
                            : 'border-border/60 bg-background/80 text-muted-foreground',
                    )}
                >
                    <Icon aria-hidden="true" className="size-3.5" />
                </span>
            </Button>
        </TableHead>
    );
}
