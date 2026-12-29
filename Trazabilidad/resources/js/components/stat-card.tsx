import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatCardVariant =
    | 'default'
    | 'success'
    | 'danger'
    | 'warning'
    | 'info';

interface StatCardProps {
    title: string;
    value: number | string;
    subtitle?: string;
    icon: LucideIcon;
    variant?: StatCardVariant;
    className?: string;
}

const VARIANT_STYLES: Record<
    StatCardVariant,
    {
        card: string;
        iconWrapper: string;
    }
> = {
    default: {
        card: 'border-l-primary from-primary/5',
        iconWrapper: 'bg-primary/10 text-primary',
    },
    success: {
        card: 'border-l-emerald-500 from-emerald-500/5',
        iconWrapper: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    danger: {
        card: 'border-l-red-500 from-red-500/5',
        iconWrapper: 'bg-red-500/10 text-red-600 dark:text-red-400',
    },
    warning: {
        card: 'border-l-amber-500 from-amber-500/5',
        iconWrapper: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    info: {
        card: 'border-l-sky-500 from-sky-500/5',
        iconWrapper: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    },
};

export function StatCard({
    title,
    value,
    subtitle,
    icon: Icon,
    variant = 'default',
    className,
}: StatCardProps) {
    const styles = VARIANT_STYLES[variant];

    return (
        <div
            className={cn(
                'flex items-center justify-between rounded-xl border border-l-4 border-border bg-linear-to-br to-transparent p-4 shadow-xs',
                styles.card,
                className,
            )}
        >
            <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {title}
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-foreground tabular-nums">
                    {value}
                </p>
                {subtitle && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {subtitle}
                    </p>
                )}
            </div>

            <div className={cn('rounded-xl p-3', styles.iconWrapper)}>
                <Icon className="size-5" />
            </div>
        </div>
    );
}
