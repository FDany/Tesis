<?php

namespace App\Http\Controllers;

use App\Enums\EstadoBolsa;
use App\Models\Bolsa;
use App\Models\TipoBolsa;
use App\Models\RemitoRecepcion;
use App\Models\Tamanio;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Routing\Attributes\Controllers\Middleware;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class StockBolsaController extends Controller
{
    private const GROUP_BY_OPTIONS = ['corriente', 'tamanio', 'color'];

    #[Middleware('permission:listar bolsas')]
    public function index(Request $request): Response
    {
        $filtros = $this->extraerFiltros($request);

        $remitosEncontrados = [];

        if (! empty($filtros['remito'])) {
            $termino = trim($filtros['remito']);

            $remitosEncontrados = RemitoRecepcion::query()
                ->with(['tipoBolsa', 'tamanio'])
                ->withCount([
                    'bolsas as total_recibidas',
                    'bolsas as disponibles' => fn(Builder $q) => $q->where('estado', EstadoBolsa::DISPONIBLE->value),
                ])
                ->where(function (Builder $sub) use ($termino) {
                    $sub->where('id', $termino)
                        ->orWhere('id', 'like', "%{$termino}%");
                })
                ->orderByDesc('fecha_recepcion')
                ->limit(10)
                ->get()
                ->map(fn(RemitoRecepcion $remito) => [
                    'id' => $remito->id,
                    'numero_remito' => $remito->id,
                    'fecha_recepcion' => $remito->fecha_recepcion?->format('d/m/Y') ?? '—',
                    'corriente_nombre' => $remito->tipoBolsa?->tipo_residuo ?? 'Sin corriente',
                    'corriente_color' => $remito->tipoBolsa?->color ?? '#6b7280',
                    'tamanio_nombre' => $remito->tamanio?->nombre ?? 'Sin tamaño',
                    'disponibles' => (int) $remito->disponibles,
                    'total_recibidas' => (int) $remito->total_recibidas,
                ])
                ->values();
        }

        $query = Bolsa::query()
            ->select([
                'tipo_bolsa_id',
                'tamanio_id',
                DB::raw('COUNT(*) as cantidad'),
            ])
            ->with(['tipoBolsa', 'tamanio'])
            ->where('estado', EstadoBolsa::DISPONIBLE->value);

        $this->aplicarFiltros($query, $filtros);

        $items = $query
            ->groupBy('tipo_bolsa_id', 'tamanio_id')
            ->get()
            ->map(fn(Bolsa $row) => [
                'corriente_id' => $row->tipo_bolsa_id,
                'corriente_nombre' => $row->tipoBolsa?->tipo_residuo ?? 'Sin corriente',
                'corriente_color' => $row->tipoBolsa?->color ?? '#6b7280',
                'tamanio_id' => $row->tamanio_id,
                'tamanio_nombre' => $row->tamanio?->nombre ?? 'Sin tamaño',
                'cantidad' => (int) $row->cantidad,
            ])
            ->values();

        return Inertia::render('stock-bolsas/index', [
            'stock' => $items,
            'totalDisponible' => (int) $items->sum('cantidad'),
            'remitosEncontrados' => $remitosEncontrados,
            'filtros' => $filtros,
            'corrientesResiduo' => TipoBolsa::orderBy('tipo_residuo')->get(['id', 'tipo_residuo', 'color']),
            'tamanios' => Tamanio::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    private function extraerFiltros(Request $request): array
    {
        $agruparPor = $request->string('agrupar_por', 'corriente')->toString();
        if (! in_array($agruparPor, self::GROUP_BY_OPTIONS, true)) {
            $agruparPor = 'corriente';
        }

        return [
            'agrupar_por' => $agruparPor,
            'remito' => $request->string('remito')->trim()->toString(),
            'corriente_residuo_id' => $request->string('corriente_residuo_id', 'TODOS')->toString(),
            'tamanio_id' => $request->string('tamanio_id', 'TODOS')->toString(),
        ];
    }

    private function aplicarFiltros(Builder $query, array $filtros): Builder
    {
        if ($filtros['corriente_residuo_id'] !== 'TODOS') {
            $query->where('tipo_bolsa_id', $filtros['corriente_residuo_id']);
        }

        if ($filtros['tamanio_id'] !== 'TODOS') {
            $query->where('tamanio_id', $filtros['tamanio_id']);
        }

        return $query;
    }
}
