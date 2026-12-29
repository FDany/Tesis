import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SortDirection } from '@/components/sortable-table-head';

type FilterValue = string | number | null | undefined;
type FilterRecord = Record<string, FilterValue>;

interface UseTableFiltersOptions<T extends FilterRecord> {
    url: string;
    initialFilters: T;
    debounceMs?: number;
    searchKey?: keyof T & string;
}

export function useTableFilters<T extends FilterRecord>({
    url,
    initialFilters,
    debounceMs = 300,
    searchKey = 'search' as keyof T & string,
}: UseTableFiltersOptions<T>) {
    const [filters, setFilters] = useState<T>(initialFilters);
    const lastSearchedRef = useRef<FilterValue>(initialFilters[searchKey] ?? '');
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const visit = useCallback(
        (nextFilters: T) => {
            const cleanParams: Record<string, string | number> = {};

            for (const [key, value] of Object.entries(nextFilters)) {
                if (value !== null && value !== undefined && value !== '') {
                    cleanParams[key] = value;
                }
            }

            router.get(url, cleanParams, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [url],
    );

    const searchValue = filters[searchKey] ?? '';

    useEffect(() => {
        if (searchValue === lastSearchedRef.current) {
            return;
        }

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            lastSearchedRef.current = searchValue;
            visit(filters);
        }, debounceMs);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchValue]);

    const setFilter = <K extends keyof T>(key: K, value: T[K]) => {
        const next = { ...filters, [key]: value, page: undefined } as T;
        setFilters(next);

        if (key !== searchKey) {
            visit(next);
        }
    };

    const setSort = (field: string | null, direction: SortDirection | null) => {
        const next = {
            ...filters,
            sort: field ?? undefined,
            direction: direction ?? undefined,
            page: undefined,
        } as T;

        setFilters(next);
        visit(next);
    };

    const clearFilters = (defaults?: Partial<T>) => {
        const cleared = Object.keys(filters).reduce((acc, key) => {
            acc[key] = undefined;
            return acc;
        }, {} as FilterRecord) as T;

        const next = { ...cleared, ...defaults } as T;
        lastSearchedRef.current = next[searchKey] ?? '';
        setFilters(next);
        visit(next);
    };

    const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
        if (
            ['per_page', 'sort', 'direction', 'page'].includes(key) ||
            value === 'TODOS' ||
            (key === 'estado' && value === 'EN_DEPOSITO') ||
            (key === 'agrupar_por' && value === 'corriente')
        ) {
            return false;
        }

        return value !== null && value !== undefined && value !== '';
    });

    return {
        filters,
        setFilter,
        setSort,
        clearFilters,
        hasActiveFilters,
    };
}
