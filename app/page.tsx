"use client";

import { useMemo, useState } from "react";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  pdf,
} from "@react-pdf/renderer";

type Canal = "Google Ads" | "Meta Ads" | "Stripe";

type MetricaDiaria = {
  fecha: string;
  canal: Canal;
  impresiones: number;
  clicks: number;
  conversiones: number;
  gasto: number;
  ingresos: number;
  revenueAtribuido: number;
  ordenes: number;
  campanas: number;
  eventosTrackeados: number;
  eventosEsperados: number;
};

type Orden = {
  fecha: string;
  idOrden: string;
  cliente: string;
  servicio: string;
  tipoPago: string;
  fuente: string;
  monto: number;
  estado: "Pagado" | "Pendiente" | "Fallido";
};

type Campana = {
  fecha: string;
  campana: string;
  plataforma: "Meta Ads" | "Google Ads";
  gasto: number;
  revenueStripe: number;
  roas: number;
  cpa: number;
};

type ProblemaTracking = {
  fecha: string;
  tipoProblema: string;
  impactoEstimado: number;
  plataforma: string;
  severidad: "Crítico" | "Alerta" | "Estable";
  hace: string;
};

type ReporteExportable = {
  periodo: string;
  moneda: string;
  empresa: string;
  metricas: MetricaDiaria[];
  panelEjecutivo: {
    revenueTotalStripe: number;
    pagosConfirmados: number;
    roasGlobal: number;
    healthScore: number;
    accionRequerida: number;
  };
  ordenes: Orden[];
  campanas: Campana[];
  trackingHealth: {
    estadoGeneral: string;
    healthScore: number;
    resumen: string;
    problemas: ProblemaTracking[];
    ingresosRiesgo: number;
  };
};

function calcularSaludTracking(eventosTrackeados: number, eventosEsperados: number) {
  return eventosEsperados > 0 ? (eventosTrackeados / eventosEsperados) * 100 : 0;
}

function estadoTracking(salud: number) {
  if (salud >= 95) {
    return "Alta";
  }

  if (salud >= 90) {
    return "Media";
  }

  return "Baja";
}

function claseBadgeEstado(estado: string) {
  if (estado === "Alta") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (estado === "Media") {
    return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  }

  return "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300";
}

function claseBadgeCanal(canal: Canal) {
  if (canal === "Google Ads") {
    return "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300";
  }

  if (canal === "Meta Ads") {
    return "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300";
  }

  return "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300";
}

const reporteSimulado = {
  periodo: "2026-02",
  moneda: "USD",
  empresa: "Acme Commerce",
  metricas: [
    {
      fecha: "2026-02-20",
      canal: "Google Ads",
      impresiones: 124000,
      clicks: 5210,
      conversiones: 410,
      gasto: 6200,
      ingresos: 13200,
      revenueAtribuido: 11880,
      ordenes: 201,
      campanas: 14,
      eventosTrackeados: 960,
      eventosEsperados: 1000,
    },
    {
      fecha: "2026-02-20",
      canal: "Meta Ads",
      impresiones: 98000,
      clicks: 4300,
      conversiones: 295,
      gasto: 4100,
      ingresos: 8300,
      revenueAtribuido: 7055,
      ordenes: 286,
      campanas: 11,
      eventosTrackeados: 910,
      eventosEsperados: 1000,
    },
    {
      fecha: "2026-02-20",
      canal: "Stripe",
      impresiones: 0,
      clicks: 0,
      conversiones: 230,
      gasto: 0,
      ingresos: 15750,
      revenueAtribuido: 15750,
      ordenes: 230,
      campanas: 0,
      eventosTrackeados: 995,
      eventosEsperados: 1000,
    },
    {
      fecha: "2026-02-21",
      canal: "Google Ads",
      impresiones: 133000,
      clicks: 5520,
      conversiones: 436,
      gasto: 6470,
      ingresos: 13860,
      revenueAtribuido: 12474,
      ordenes: 418,
      campanas: 15,
      eventosTrackeados: 972,
      eventosEsperados: 1000,
    },
    {
      fecha: "2026-02-21",
      canal: "Meta Ads",
      impresiones: 102500,
      clicks: 4470,
      conversiones: 305,
      gasto: 4280,
      ingresos: 8790,
      revenueAtribuido: 7471,
      ordenes: 292,
      campanas: 12,
      eventosTrackeados: 928,
      eventosEsperados: 1000,
    },
    {
      fecha: "2026-02-21",
      canal: "Stripe",
      impresiones: 0,
      clicks: 0,
      conversiones: 242,
      gasto: 0,
      ingresos: 16490,
      revenueAtribuido: 16490,
      ordenes: 242,
      campanas: 0,
      eventosTrackeados: 996,
      eventosEsperados: 1000,
    },
  ] as MetricaDiaria[],
};

const modulosCmsSimulados = {
  panelEjecutivo: {
    revenueTotalStripe: 128400,
    pagosConfirmados: 1240,
    roasGlobal: 4.2,
    healthScore: 72,
    accionRequerida: 1250,
  },
  ordenes: [
    {
      fecha: "2026-02-20",
      idOrden: "ord_7721",
      cliente: "Julie Smith",
      servicio: "LLC Formation - Standard",
      tipoPago: "Pago único",
      fuente: "Meta",
      monto: 499,
      estado: "Pagado",
    },
    {
      fecha: "2026-02-20",
      idOrden: "ord_7722",
      cliente: "Emma Green",
      servicio: "Tax Filing - Pro",
      tipoPago: "Pago único",
      fuente: "Google",
      monto: 399,
      estado: "Pagado",
    },
    {
      fecha: "2026-02-21",
      idOrden: "ord_7723",
      cliente: "Noah Wilson",
      servicio: "LLC Formation - Standard",
      tipoPago: "Pago único",
      fuente: "Meta",
      monto: 499,
      estado: "Pagado",
    },
    {
      fecha: "2026-02-21",
      idOrden: "ord_7724",
      cliente: "Mia Johnson",
      servicio: "Compliance Add-on",
      tipoPago: "Pago único",
      fuente: "Stripe",
      monto: 249,
      estado: "Pagado",
    },
  ] as Orden[],
  campanas: [
    {
      fecha: "2026-02-20",
      campana: "US-Retargeting-LAL",
      plataforma: "Meta Ads",
      gasto: 12400,
      revenueStripe: 54200,
      roas: 4.37,
      cpa: 24.5,
    },
    {
      fecha: "2026-02-20",
      campana: "US-Prospecting-Video",
      plataforma: "Meta Ads",
      gasto: 9800,
      revenueStripe: 36500,
      roas: 3.72,
      cpa: 29.9,
    },
    {
      fecha: "2026-02-21",
      campana: "Search-Brand-US",
      plataforma: "Google Ads",
      gasto: 7600,
      revenueStripe: 33100,
      roas: 4.36,
      cpa: 21.2,
    },
    {
      fecha: "2026-02-21",
      campana: "Search-Generic-LLC",
      plataforma: "Google Ads",
      gasto: 6900,
      revenueStripe: 24800,
      roas: 3.59,
      cpa: 27.4,
    },
  ] as Campana[],
  trackingHealth: {
    estadoGeneral: "Requiere revisión",
    healthScore: 72,
    resumen: "Se detectaron pequeños retrasos de sincronización y pérdidas parciales de parámetros UTM.",
    ingresosRiesgo: 7700,
    problemas: [
      {
        fecha: "2026-02-20",
        tipoProblema: "Evento faltante",
        impactoEstimado: 4200,
        plataforma: "Meta Pixel",
        severidad: "Crítico",
        hace: "Hace 3h",
      },
      {
        fecha: "2026-02-20",
        tipoProblema: "Fuente no mapeada",
        impactoEstimado: 2400,
        plataforma: "Rastreador UTM",
        severidad: "Alerta",
        hace: "Hace 20h",
      },
      {
        fecha: "2026-02-21",
        tipoProblema: "Evento duplicado",
        impactoEstimado: 1100,
        plataforma: "Google Ads",
        severidad: "Alerta",
        hace: "Hace 1d",
      },
    ] as ProblemaTracking[],
  },
};

const estilosPdf = StyleSheet.create({
  page: { padding: 24, fontSize: 11 },
  title: { fontSize: 16, marginBottom: 10 },
  subtitle: { marginBottom: 14 },
  sectionTitle: { fontSize: 13, marginBottom: 8, fontWeight: 700 },
  summaryGrid: { flexDirection: "row", flexWrap: "wrap", marginBottom: 12 },
  summaryCard: {
    width: "48%",
    borderWidth: 0.5,
    borderColor: "#ccc",
    padding: 8,
    marginRight: "2%",
    marginBottom: 8,
  },
  summaryLabel: { fontSize: 9, color: "#666", marginBottom: 4 },
  summaryValue: { fontSize: 12, fontWeight: 700 },
  lineItem: { marginBottom: 4 },
  sectionSpacing: { marginTop: 10 },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#999",
    paddingBottom: 4,
    marginBottom: 4,
    fontWeight: 700,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
    paddingVertical: 4,
  },
  c1: { width: "16%" },
  c2: { width: "16%" },
  c3: { width: "18%", textAlign: "right" },
  c4: { width: "12%", textAlign: "right" },
  c5: { width: "12%", textAlign: "right" },
  c6: { width: "14%", textAlign: "right" },
  c7: { width: "14%", textAlign: "right" },
  c8: { width: "12%", textAlign: "right" },
});

function ReportePdf({ data }: { data: ReporteExportable; }) {
  const totalGasto = data.metricas.reduce((acc, fila) => acc + fila.gasto, 0);
  const totalIngresos = data.metricas.reduce((acc, fila) => acc + fila.ingresos, 0);
  const totalRevenueAtribuido = data.metricas.reduce(
    (acc, fila) => acc + fila.revenueAtribuido,
    0,
  );
  const totalOrdenes = data.metricas.reduce((acc, fila) => acc + fila.ordenes, 0);
  const totalCampanas = data.metricas.reduce((acc, fila) => acc + fila.campanas, 0);
  const totalEventosTrackeados = data.metricas.reduce((acc, fila) => acc + fila.eventosTrackeados, 0);
  const totalEventosEsperados = data.metricas.reduce((acc, fila) => acc + fila.eventosEsperados, 0);
  const saludTracking = calcularSaludTracking(totalEventosTrackeados, totalEventosEsperados);
  const roas = totalGasto > 0 ? totalIngresos / totalGasto : 0;
  const ticketPromedio = totalOrdenes > 0 ? totalRevenueAtribuido / totalOrdenes : 0;

  const resumenPorCanal = (Object.entries(
    data.metricas.reduce<Record<Canal, { revenueAtribuido: number; gasto: number; ordenes: number; }>>(
      (acc, fila) => {
        if (!acc[fila.canal]) {
          acc[fila.canal] = { revenueAtribuido: 0, gasto: 0, ordenes: 0 };
        }
        acc[fila.canal].revenueAtribuido += fila.revenueAtribuido;
        acc[fila.canal].gasto += fila.gasto;
        acc[fila.canal].ordenes += fila.ordenes;
        return acc;
      },
      {} as Record<Canal, { revenueAtribuido: number; gasto: number; ordenes: number; }>,
    ),
  ) as [Canal, { revenueAtribuido: number; gasto: number; ordenes: number; }][])
    .map(([canal, valores]) => ({
      canal,
      ...valores,
      roas: valores.gasto > 0 ? valores.revenueAtribuido / valores.gasto : 0,
      share: totalRevenueAtribuido > 0 ? (valores.revenueAtribuido / totalRevenueAtribuido) * 100 : 0,
    }))
    .sort((a, b) => b.revenueAtribuido - a.revenueAtribuido);

  const canalPrincipal = resumenPorCanal[0]?.canal ?? "Sin datos";

  const totalOrdenesExport = data.ordenes.length;
  const totalCampanasExport = data.campanas.length;
  const totalProblemasTracking = data.trackingHealth.problemas.length;

  return (
    <Document>
      <Page size="A4" style={estilosPdf.page}>
        <Text style={estilosPdf.title}>Panel Ejecutivo - {data.empresa}</Text>
        <Text style={estilosPdf.subtitle}>
          Período: {data.periodo} | Moneda: {data.moneda}
        </Text>

        <Text style={estilosPdf.sectionTitle}>Resumen ejecutivo</Text>

        <View style={estilosPdf.summaryGrid}>
          <View style={estilosPdf.summaryCard}>
            <Text style={estilosPdf.summaryLabel}>Revenue atribuido</Text>
            <Text style={estilosPdf.summaryValue}>{totalRevenueAtribuido.toFixed(2)}</Text>
          </View>
          <View style={estilosPdf.summaryCard}>
            <Text style={estilosPdf.summaryLabel}>Órdenes</Text>
            <Text style={estilosPdf.summaryValue}>{totalOrdenes}</Text>
          </View>
          <View style={estilosPdf.summaryCard}>
            <Text style={estilosPdf.summaryLabel}>Ticket promedio</Text>
            <Text style={estilosPdf.summaryValue}>{ticketPromedio.toFixed(2)}</Text>
          </View>
          <View style={estilosPdf.summaryCard}>
            <Text style={estilosPdf.summaryLabel}>ROAS</Text>
            <Text style={estilosPdf.summaryValue}>{roas.toFixed(2)}x</Text>
          </View>
          <View style={estilosPdf.summaryCard}>
            <Text style={estilosPdf.summaryLabel}>Campañas</Text>
            <Text style={estilosPdf.summaryValue}>{totalCampanas}</Text>
          </View>
          <View style={estilosPdf.summaryCard}>
            <Text style={estilosPdf.summaryLabel}>Salud tracking</Text>
            <Text style={estilosPdf.summaryValue}>
              {saludTracking.toFixed(2)}% ({estadoTracking(saludTracking)})
            </Text>
          </View>
        </View>

        <Text style={estilosPdf.lineItem}>Revenue total Stripe: {data.panelEjecutivo.revenueTotalStripe.toFixed(2)}</Text>
        <Text style={estilosPdf.lineItem}>Pagos confirmados: {data.panelEjecutivo.pagosConfirmados}</Text>
        <Text style={estilosPdf.lineItem}>Health score: {data.panelEjecutivo.healthScore}</Text>
        <Text style={estilosPdf.lineItem}>Acción requerida: {data.panelEjecutivo.accionRequerida.toFixed(2)}</Text>

        <Text style={estilosPdf.sectionTitle}>Atribución por canal</Text>
        {resumenPorCanal.map((fila) => (
          <Text key={fila.canal} style={{ marginBottom: 4 }}>
            {fila.canal}: revenue {fila.revenueAtribuido.toFixed(2)} | share {fila.share.toFixed(2)}% | órdenes {fila.ordenes} | roas {fila.roas.toFixed(2)}x
          </Text>
        ))}

        <Text style={{ marginTop: 10 }}>
          Canal principal por revenue atribuido: {canalPrincipal}
        </Text>
      </Page>

      <Page size="A4" style={estilosPdf.page}>
        <Text style={estilosPdf.title}>Órdenes - {data.empresa}</Text>
        <Text style={estilosPdf.subtitle}>
          Total órdenes exportadas: {totalOrdenesExport}
        </Text>

        <View style={estilosPdf.tableHeader}>
          <Text style={estilosPdf.c1}>Fecha</Text>
          <Text style={estilosPdf.c2}>Orden</Text>
          <Text style={estilosPdf.c3}>Cliente</Text>
          <Text style={estilosPdf.c4}>Fuente</Text>
          <Text style={estilosPdf.c5}>Estado</Text>
          <Text style={estilosPdf.c6}>Tipo pago</Text>
          <Text style={estilosPdf.c7}>Servicio</Text>
          <Text style={estilosPdf.c8}>Monto</Text>
        </View>

        {data.ordenes.map((fila) => (
          <View key={fila.idOrden} style={estilosPdf.row}>
            <Text style={estilosPdf.c1}>{fila.fecha}</Text>
            <Text style={estilosPdf.c2}>{fila.idOrden}</Text>
            <Text style={estilosPdf.c3}>{fila.cliente}</Text>
            <Text style={estilosPdf.c4}>{fila.fuente}</Text>
            <Text style={estilosPdf.c5}>{fila.estado}</Text>
            <Text style={estilosPdf.c6}>{fila.tipoPago}</Text>
            <Text style={estilosPdf.c7}>{fila.servicio}</Text>
            <Text style={estilosPdf.c8}>{fila.monto.toFixed(2)}</Text>
          </View>
        ))}
      </Page>

      <Page size="A4" style={estilosPdf.page}>
        <Text style={estilosPdf.title}>Campañas - {data.empresa}</Text>
        <Text style={estilosPdf.subtitle}>
          Total campañas exportadas: {totalCampanasExport}
        </Text>
        <View style={estilosPdf.tableHeader}>
          <Text style={estilosPdf.c1}>Fecha</Text>
          <Text style={estilosPdf.c2}>Campaña</Text>
          <Text style={estilosPdf.c3}>Plataforma</Text>
          <Text style={estilosPdf.c4}>Gasto</Text>
          <Text style={estilosPdf.c5}>Revenue</Text>
          <Text style={estilosPdf.c6}>ROAS</Text>
          <Text style={estilosPdf.c7}>CPA</Text>
          <Text style={estilosPdf.c8}></Text>
        </View>
        {data.campanas.map((fila) => (
          <View key={`${fila.fecha}-${fila.campana}`} style={estilosPdf.row}>
            <Text style={estilosPdf.c1}>{fila.fecha}</Text>
            <Text style={estilosPdf.c2}>{fila.campana}</Text>
            <Text style={estilosPdf.c3}>{fila.plataforma}</Text>
            <Text style={estilosPdf.c4}>{fila.gasto.toFixed(2)}</Text>
            <Text style={estilosPdf.c5}>{fila.revenueStripe.toFixed(2)}</Text>
            <Text style={estilosPdf.c6}>{fila.roas.toFixed(2)}x</Text>
            <Text style={estilosPdf.c7}>{fila.cpa.toFixed(2)}</Text>
            <Text style={estilosPdf.c8}></Text>
          </View>
        ))}
      </Page>

      <Page size="A4" style={estilosPdf.page}>
        <Text style={estilosPdf.title}>Tracking Health - {data.empresa}</Text>
        <Text style={estilosPdf.subtitle}>
          Score: {data.trackingHealth.healthScore} | Estado: {data.trackingHealth.estadoGeneral}
        </Text>
        <Text style={estilosPdf.lineItem}>{data.trackingHealth.resumen}</Text>
        <Text style={estilosPdf.lineItem}>Problemas detectados: {totalProblemasTracking}</Text>
        <Text style={estilosPdf.lineItem}>Ingresos estimados en riesgo: {data.trackingHealth.ingresosRiesgo.toFixed(2)}</Text>

        <Text style={[estilosPdf.sectionTitle, estilosPdf.sectionSpacing]}>Incidencias</Text>
        <View style={estilosPdf.tableHeader}>
          <Text style={estilosPdf.c1}>Fecha</Text>
          <Text style={estilosPdf.c2}>Problema</Text>
          <Text style={estilosPdf.c3}>Plataforma</Text>
          <Text style={estilosPdf.c4}>Severidad</Text>
          <Text style={estilosPdf.c5}>Impacto</Text>
          <Text style={estilosPdf.c6}>Detectado</Text>
          <Text style={estilosPdf.c7}></Text>
          <Text style={estilosPdf.c8}></Text>
        </View>
        {data.trackingHealth.problemas.map((fila, index) => (
          <View key={`${fila.fecha}-${fila.tipoProblema}-${index}`} style={estilosPdf.row}>
            <Text style={estilosPdf.c1}>{fila.fecha}</Text>
            <Text style={estilosPdf.c2}>{fila.tipoProblema}</Text>
            <Text style={estilosPdf.c3}>{fila.plataforma}</Text>
            <Text style={estilosPdf.c4}>{fila.severidad}</Text>
            <Text style={estilosPdf.c5}>{fila.impactoEstimado.toFixed(2)}</Text>
            <Text style={estilosPdf.c6}>{fila.hace}</Text>
            <Text style={estilosPdf.c7}></Text>
            <Text style={estilosPdf.c8}></Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}

export default function Home() {
  const fechasDisponibles = useMemo(
    () => [...new Set(reporteSimulado.metricas.map((fila) => fila.fecha))].sort(),
    [],
  );

  const fechaMinima = fechasDisponibles[0] ?? "";
  const fechaMaxima = fechasDisponibles[fechasDisponibles.length - 1] ?? "";

  const [fechaDesde, setFechaDesde] = useState(fechaMinima);
  const [fechaHasta, setFechaHasta] = useState(fechaMaxima);

  const rangoValido = Boolean(fechaDesde && fechaHasta && fechaDesde <= fechaHasta);

  const metricasFiltradas = useMemo(() => {
    if (!rangoValido) {
      return [] as MetricaDiaria[];
    }

    return reporteSimulado.metricas.filter(
      (fila) => fila.fecha >= fechaDesde && fila.fecha <= fechaHasta,
    );
  }, [fechaDesde, fechaHasta, rangoValido]);

  const periodoSeleccionado = rangoValido
    ? `${fechaDesde}_a_${fechaHasta}`
    : "rango-invalido";

  const ordenesFiltradas = useMemo(
    () => modulosCmsSimulados.ordenes.filter(
      (fila) => fila.fecha >= fechaDesde && fila.fecha <= fechaHasta,
    ),
    [fechaDesde, fechaHasta],
  );

  const campanasFiltradas = useMemo(
    () => modulosCmsSimulados.campanas.filter(
      (fila) => fila.fecha >= fechaDesde && fila.fecha <= fechaHasta,
    ),
    [fechaDesde, fechaHasta],
  );

  const problemasTrackingFiltrados = useMemo(
    () => modulosCmsSimulados.trackingHealth.problemas.filter(
      (fila) => fila.fecha >= fechaDesde && fila.fecha <= fechaHasta,
    ),
    [fechaDesde, fechaHasta],
  );

  const reporteFiltrado: ReporteExportable = {
    ...reporteSimulado,
    periodo: rangoValido ? `${fechaDesde} a ${fechaHasta}` : "Rango inválido",
    metricas: metricasFiltradas,
    panelEjecutivo: {
      ...modulosCmsSimulados.panelEjecutivo,
      revenueTotalStripe: metricasFiltradas.reduce((acc, fila) => acc + fila.ingresos, 0),
      pagosConfirmados: ordenesFiltradas.length,
      roasGlobal: metricasFiltradas.reduce((acc, fila) => acc + fila.gasto, 0) > 0
        ? metricasFiltradas.reduce((acc, fila) => acc + fila.revenueAtribuido, 0)
        / metricasFiltradas.reduce((acc, fila) => acc + fila.gasto, 0)
        : 0,
      healthScore: Math.round(calcularSaludTracking(
        metricasFiltradas.reduce((acc, fila) => acc + fila.eventosTrackeados, 0),
        metricasFiltradas.reduce((acc, fila) => acc + fila.eventosEsperados, 0),
      )),
      accionRequerida: problemasTrackingFiltrados.reduce((acc, fila) => acc + fila.impactoEstimado, 0),
    },
    ordenes: ordenesFiltradas,
    campanas: campanasFiltradas,
    trackingHealth: {
      ...modulosCmsSimulados.trackingHealth,
      healthScore: Math.round(calcularSaludTracking(
        metricasFiltradas.reduce((acc, fila) => acc + fila.eventosTrackeados, 0),
        metricasFiltradas.reduce((acc, fila) => acc + fila.eventosEsperados, 0),
      )),
      problemas: problemasTrackingFiltrados,
      ingresosRiesgo: problemasTrackingFiltrados.reduce((acc, fila) => acc + fila.impactoEstimado, 0),
    },
  };

  const totalGasto = metricasFiltradas.reduce(
    (acc, fila) => acc + fila.gasto,
    0,
  );

  const totalIngresos = metricasFiltradas.reduce(
    (acc, fila) => acc + fila.ingresos,
    0,
  );

  const totalRevenueAtribuido = metricasFiltradas.reduce(
    (acc, fila) => acc + fila.revenueAtribuido,
    0,
  );

  const totalOrdenes = metricasFiltradas.reduce(
    (acc, fila) => acc + fila.ordenes,
    0,
  );

  const totalCampanas = metricasFiltradas.reduce(
    (acc, fila) => acc + fila.campanas,
    0,
  );

  const totalEventosTrackeados = metricasFiltradas.reduce(
    (acc, fila) => acc + fila.eventosTrackeados,
    0,
  );

  const totalEventosEsperados = metricasFiltradas.reduce(
    (acc, fila) => acc + fila.eventosEsperados,
    0,
  );

  const saludTracking = totalEventosEsperados > 0
    ? (totalEventosTrackeados / totalEventosEsperados) * 100
    : 0;

  const ticketPromedio = totalOrdenes > 0 ? totalRevenueAtribuido / totalOrdenes : 0;
  const cpaPromedio = totalOrdenes > 0 ? totalGasto / totalOrdenes : 0;

  const resumenPorCanal = useMemo(() => {
    const acumulado = metricasFiltradas.reduce<Record<Canal, {
      revenueAtribuido: number;
      ordenes: number;
      gasto: number;
      eventosTrackeados: number;
      eventosEsperados: number;
    }>>(
      (acc, fila) => {
        if (!acc[fila.canal]) {
          acc[fila.canal] = {
            revenueAtribuido: 0,
            ordenes: 0,
            gasto: 0,
            eventosTrackeados: 0,
            eventosEsperados: 0,
          };
        }

        acc[fila.canal].revenueAtribuido += fila.revenueAtribuido;
        acc[fila.canal].ordenes += fila.ordenes;
        acc[fila.canal].gasto += fila.gasto;
        acc[fila.canal].eventosTrackeados += fila.eventosTrackeados;
        acc[fila.canal].eventosEsperados += fila.eventosEsperados;
        return acc;
      },
      {} as Record<Canal, {
        revenueAtribuido: number;
        ordenes: number;
        gasto: number;
        eventosTrackeados: number;
        eventosEsperados: number;
      }>,
    );

    return (Object.keys(acumulado) as Canal[]).map((canal) => {
      const dataCanal = acumulado[canal];
      const roas = dataCanal.gasto > 0 ? dataCanal.revenueAtribuido / dataCanal.gasto : 0;
      const salud = calcularSaludTracking(dataCanal.eventosTrackeados, dataCanal.eventosEsperados);
      const shareRevenue = totalRevenueAtribuido > 0
        ? (dataCanal.revenueAtribuido / totalRevenueAtribuido) * 100
        : 0;

      return {
        canal,
        ...dataCanal,
        roas,
        salud,
        shareRevenue,
      };
    });
  }, [metricasFiltradas, totalRevenueAtribuido]);

  const canalPrincipal = resumenPorCanal.reduce<Canal | null>((mejor, actual) => {
    if (!mejor) {
      return actual.canal;
    }

    const valorMejor = resumenPorCanal.find((fila) => fila.canal === mejor)?.revenueAtribuido ?? 0;
    return actual.revenueAtribuido > valorMejor ? actual.canal : mejor;
  }, null);

  const exportarExcelEstilizado = async () => {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    const numero = new Intl.NumberFormat("es-AR");
    const moneda = new Intl.NumberFormat("es-AR", {
      style: "currency",
      signDisplay: "never",
      currency: reporteSimulado.moneda,
      maximumFractionDigits: 2,
    });

    const agregarTabla = (
      hoja: string,
      columnas: string[],
      filas: Array<Record<string, string | number>>,
    ) => {
      const ws = workbook.addWorksheet(hoja);
      ws.columns = columnas.map((columna) => ({
        header: columna,
        key: columna,
        width: Math.max(14, Math.min(36, columna.length + 6)),
      }));

      ws.views = [{ state: "frozen", ySplit: 1 }];

      const headerRow = ws.getRow(1);
      headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
      headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF111827" },
      };
      headerRow.alignment = { vertical: "middle", horizontal: "left" };

      filas.forEach((fila, index) => {
        ws.addRow(fila);
        const row = ws.getRow(index + 2);
        row.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: index % 2 === 0 ? "FFF9FAFB" : "FFFFFFFF" },
        };
      });

      ws.eachRow((row) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: "thin", color: { argb: "FFE5E7EB" } },
            left: { style: "thin", color: { argb: "FFE5E7EB" } },
            bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
            right: { style: "thin", color: { argb: "FFE5E7EB" } },
          };
          cell.alignment = { vertical: "middle", horizontal: "left" };
        });
      });
    };

    agregarTabla(
      "Panel Ejecutivo",
      ["Métrica", "Valor"],
      [
        { Métrica: "Revenue total Stripe", Valor: moneda.format(reporteFiltrado.panelEjecutivo.revenueTotalStripe) },
        { Métrica: "Pagos confirmados", Valor: numero.format(reporteFiltrado.panelEjecutivo.pagosConfirmados) },
        { Métrica: "ROAS global", Valor: `${reporteFiltrado.panelEjecutivo.roasGlobal.toFixed(2)}x` },
        { Métrica: "Health score", Valor: numero.format(reporteFiltrado.panelEjecutivo.healthScore) },
        { Métrica: "Acción requerida", Valor: moneda.format(reporteFiltrado.panelEjecutivo.accionRequerida) },
      ],
    );

    agregarTabla(
      "Órdenes",
      ["Fecha", "ID Orden", "Cliente", "Servicio", "Tipo pago", "Fuente", "Monto", "Estado"],
      reporteFiltrado.ordenes.map((fila) => ({
        Fecha: fila.fecha,
        "ID Orden": fila.idOrden,
        Cliente: fila.cliente,
        Servicio: fila.servicio,
        "Tipo pago": fila.tipoPago,
        Fuente: fila.fuente,
        Monto: moneda.format(fila.monto),
        Estado: fila.estado,
      })),
    );

    agregarTabla(
      "Campañas",
      ["Fecha", "Campaña", "Plataforma", "Gasto", "Revenue Stripe", "ROAS", "CPA"],
      reporteFiltrado.campanas.map((fila) => ({
        Fecha: fila.fecha,
        Campaña: fila.campana,
        Plataforma: fila.plataforma,
        Gasto: moneda.format(fila.gasto),
        "Revenue Stripe": moneda.format(fila.revenueStripe),
        ROAS: `${fila.roas.toFixed(2)}x`,
        CPA: moneda.format(fila.cpa),
      })),
    );

    agregarTabla(
      "Tracking Health",
      ["Métrica", "Valor"],
      [
        { Métrica: "Estado general", Valor: reporteFiltrado.trackingHealth.estadoGeneral },
        { Métrica: "Health score", Valor: numero.format(reporteFiltrado.trackingHealth.healthScore) },
        { Métrica: "Ingresos estimados en riesgo", Valor: moneda.format(reporteFiltrado.trackingHealth.ingresosRiesgo) },
      ],
    );

    agregarTabla(
      "Tracking Incidencias",
      ["Fecha", "Tipo problema", "Plataforma", "Severidad", "Impacto estimado", "Detectado"],
      reporteFiltrado.trackingHealth.problemas.map((fila) => ({
        Fecha: fila.fecha,
        "Tipo problema": fila.tipoProblema,
        Plataforma: fila.plataforma,
        Severidad: fila.severidad,
        "Impacto estimado": moneda.format(fila.impactoEstimado),
        Detectado: fila.hace,
      })),
    );

    agregarTabla(
      "Detalle métricas",
      [
        "Fecha",
        "Canal",
        "Impresiones",
        "Clicks",
        "Conversiones",
        "Revenue atribuido",
        "Share revenue atribuido",
        "Órdenes",
        "Campañas",
        "Salud tracking",
        "Estado tracking",
        "CTR",
        `Gasto (${reporteSimulado.moneda})`,
        `Ingresos (${reporteSimulado.moneda})`,
        `CPC (${reporteSimulado.moneda})`,
        `CPA (${reporteSimulado.moneda})`,
        "ROAS",
      ],
      metricasFiltradas.map((fila) => {
        const ctr = fila.impresiones > 0 ? (fila.clicks / fila.impresiones) * 100 : 0;
        const cpc = fila.clicks > 0 ? fila.gasto / fila.clicks : 0;
        const cpa = fila.conversiones > 0 ? fila.gasto / fila.conversiones : 0;
        const roas = fila.gasto > 0 ? fila.ingresos / fila.gasto : 0;

        return {
          Fecha: fila.fecha,
          Canal: fila.canal,
          Impresiones: numero.format(fila.impresiones),
          Clicks: numero.format(fila.clicks),
          Conversiones: numero.format(fila.conversiones),
          "Revenue atribuido": moneda.format(fila.revenueAtribuido),
          "Share revenue atribuido": `${(totalRevenueAtribuido > 0 ? (fila.revenueAtribuido / totalRevenueAtribuido) * 100 : 0).toFixed(2)}%`,
          Órdenes: numero.format(fila.ordenes),
          Campañas: numero.format(fila.campanas),
          "Salud tracking": `${calcularSaludTracking(fila.eventosTrackeados, fila.eventosEsperados).toFixed(2)}%`,
          "Estado tracking": estadoTracking(calcularSaludTracking(fila.eventosTrackeados, fila.eventosEsperados)),
          CTR: `${ctr.toFixed(2)}%`,
          [`Gasto (${reporteSimulado.moneda})`]: moneda.format(fila.gasto),
          [`Ingresos (${reporteSimulado.moneda})`]: moneda.format(fila.ingresos),
          [`CPC (${reporteSimulado.moneda})`]: moneda.format(cpc),
          [`CPA (${reporteSimulado.moneda})`]: moneda.format(cpa),
          ROAS: `${roas.toFixed(2)}x`,
        };
      }),
    );

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([
      buffer,
    ], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `reporte-metricas-${periodoSeleccionado}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportarPdf = async () => {
    const blob = await pdf(<ReportePdf data={reporteFiltrado} />).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `reporte-metricas-${periodoSeleccionado}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 p-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Reportes de marketing y ventas</h1>
        <p className="text-sm opacity-80">
          Google Ads + Meta Ads + Stripe | Período {reporteFiltrado.periodo}
        </p>
      </header>

      <section className="grid gap-4 rounded-xl border border-black/10 p-4 dark:border-white/20 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm">
          <span>Fecha desde</span>
          <input
            type="date"
            value={fechaDesde}
            min={fechaMinima}
            max={fechaMaxima}
            onChange={(event) => setFechaDesde(event.target.value)}
            className="rounded-md border border-black/20 bg-transparent px-3 py-2 dark:border-white/20"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span>Fecha hasta</span>
          <input
            type="date"
            value={fechaHasta}
            min={fechaMinima}
            max={fechaMaxima}
            onChange={(event) => setFechaHasta(event.target.value)}
            className="rounded-md border border-black/20 bg-transparent px-3 py-2 dark:border-white/20"
          />
        </label>
      </section>

      {!rangoValido && (
        <p className="text-sm text-red-600 dark:text-red-400">
          El rango seleccionado es inválido: la fecha desde debe ser menor o igual a la fecha hasta.
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">Revenue atribuido</h2>
          <p className="text-2xl font-semibold">${totalRevenueAtribuido.toFixed(2)}</p>
        </article>
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">Órdenes</h2>
          <p className="text-2xl font-semibold">{totalOrdenes}</p>
        </article>
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">Campañas</h2>
          <p className="text-2xl font-semibold">{totalCampanas}</p>
        </article>
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">Salud tracking</h2>
          <p className="text-2xl font-semibold">{saludTracking.toFixed(2)}%</p>
        </article>
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">Total gasto ads</h2>
          <p className="text-2xl font-semibold">${totalGasto.toFixed(2)}</p>
        </article>
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">Total ingresos</h2>
          <p className="text-2xl font-semibold">${totalIngresos.toFixed(2)}</p>
        </article>
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">ROAS</h2>
          <p className="text-2xl font-semibold">
            {totalGasto > 0 ? `${(totalIngresos / totalGasto).toFixed(2)}x` : "0.00x"}
          </p>
        </article>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">Canal principal</h2>
          <p className="text-2xl font-semibold">{canalPrincipal ?? "Sin datos"}</p>
        </article>
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">Ticket promedio atribuido</h2>
          <p className="text-2xl font-semibold">${ticketPromedio.toFixed(2)}</p>
        </article>
        <article className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <h2 className="text-sm opacity-70">CPA promedio</h2>
          <p className="text-2xl font-semibold">${cpaPromedio.toFixed(2)}</p>
        </article>
      </section>

      <section className="overflow-x-auto rounded-xl border border-black/10 bg-white/40 shadow-sm dark:border-white/20 dark:bg-white/5">
        <div className="border-b border-black/10 px-4 py-3 text-sm font-semibold dark:border-white/20">
          Resumen por canal
        </div>
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 border-b border-black/10 bg-black/[.03] dark:border-white/20 dark:bg-white/[.04]">
            <tr className="text-left">
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide opacity-70">Canal</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Revenue atribuido</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Share revenue</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Órdenes</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">ROAS</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Tracking</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Estado</th>
            </tr>
          </thead>
          <tbody>
            {resumenPorCanal.map((fila, index) => (
              <tr
                key={fila.canal}
                className={`border-b border-black/5 transition-colors hover:bg-black/[.03] dark:border-white/10 dark:hover:bg-white/[.05] ${index % 2 === 0 ? "bg-transparent" : "bg-black/[.015] dark:bg-white/[.02]"}`}
              >
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${claseBadgeCanal(fila.canal)}`}>
                    {fila.canal}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium">${fila.revenueAtribuido.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{fila.shareRevenue.toFixed(2)}%</td>
                <td className="px-4 py-3 text-right">{fila.ordenes}</td>
                <td className="px-4 py-3 text-right font-medium">{fila.roas.toFixed(2)}x</td>
                <td className="px-4 py-3 text-right">{fila.salud.toFixed(2)}%</td>
                <td className="px-4 py-3 text-right">
                  <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${claseBadgeEstado(estadoTracking(fila.salud))}`}>
                    {estadoTracking(fila.salud)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-xl border border-black/10 p-4 text-sm dark:border-white/20">
        <p className="font-medium">Cómo leer este reporte</p>
        <p className="opacity-80">
          Revenue atribuido: ingresos asignados al canal. Salud tracking: calidad de medición basada en eventos trackeados vs esperados. Estado tracking: Alta (≥95%), Media (90-94.99%), Baja (&lt;90%).
        </p>
      </section>

      <section className="overflow-x-auto rounded-xl border border-black/10 bg-white/40 shadow-sm dark:border-white/20 dark:bg-white/5">
        <div className="border-b border-black/10 px-4 py-3 text-sm font-semibold dark:border-white/20">
          Detalle diario de métricas
        </div>
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 border-b border-black/10 bg-black/[.03] dark:border-white/20 dark:bg-white/[.04]">
            <tr className="text-left">
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide opacity-70">Fecha</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide opacity-70">Canal</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Revenue atribuido</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Órdenes</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Campañas</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Salud tracking</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Gasto</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide opacity-70">Ingresos</th>
            </tr>
          </thead>
          <tbody>
            {metricasFiltradas.map((fila, index) => (
              <tr
                key={`${fila.fecha}-${fila.canal}-${index}`}
                className={`border-b border-black/5 transition-colors hover:bg-black/[.03] dark:border-white/10 dark:hover:bg-white/[.05] ${index % 2 === 0 ? "bg-transparent" : "bg-black/[.015] dark:bg-white/[.02]"}`}
              >
                <td className="px-4 py-3">{fila.fecha}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${claseBadgeCanal(fila.canal)}`}>
                    {fila.canal}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium">${fila.revenueAtribuido.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{fila.ordenes}</td>
                <td className="px-4 py-3 text-right">{fila.campanas}</td>
                <td className="px-4 py-3 text-right">
                  {calcularSaludTracking(fila.eventosTrackeados, fila.eventosEsperados).toFixed(2)}%
                </td>
                <td className="px-4 py-3 text-right font-medium">${fila.gasto.toFixed(2)}</td>
                <td className="px-4 py-3 text-right font-medium">${fila.ingresos.toFixed(2)}</td>
              </tr>
            ))}
            {metricasFiltradas.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center opacity-70">
                  No hay datos para el período seleccionado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="flex flex-wrap gap-3">
        <button
          onClick={exportarExcelEstilizado}
          disabled={!rangoValido}
          className="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          Exportar Excel
        </button>
        <button
          onClick={exportarPdf}
          disabled={!rangoValido}
          className="rounded-md border border-black/20 px-4 py-2 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
        >
          Exportar PDF
        </button>
      </section>
    </main>
  );
}
