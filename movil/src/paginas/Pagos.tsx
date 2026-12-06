import {
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  type RefresherCustomEvent,
} from '@ionic/react';
import Encabezado from '../compartido/Encabezado';
import { Cargando, MensajeError, Vacio } from '../compartido/Estados';
import { dinero, estaVencido, fecha, nombreDelConcepto } from '../compartido/formato';
import type { Pago } from '../compartido/tipos';
import { usePeriodos } from '../compartido/usePeriodos';
import { usePagos } from '../pagos/usePagos';
import '../pagos/pagos.css';

// El estado de cuenta. Solo se consulta: para pagar el alumno entra al portal.
export default function Pagos() {
  const { pagos, cargando, error, reintentar } = usePagos();
  const periodos = usePeriodos();

  function recargar(e: RefresherCustomEvent) {
    reintentar();
    if (periodos.error) periodos.reintentar();
    e.detail.complete();
  }

  function clavePeriodo(periodoId: number): string {
    for (const per of periodos.periodos) {
      if (per.id === periodoId) return per.clave;
    }
    return '';
  }

  function renglon(p: Pago) {
    const vencido = estaVencido(p);

    let detalle = `Vence el ${fecha(p.fechaLimite)}`;
    let etiqueta = <span className="etiqueta etiqueta--ambar">Pendiente</span>;
    if (p.estado === 'pagado') {
      detalle = p.fechaPago ? `Pagado el ${fecha(p.fechaPago)}` : 'Pagado';
      etiqueta = <span className="etiqueta etiqueta--verde">Pagado</span>;
    } else if (vencido) {
      detalle = `Venció el ${fecha(p.fechaLimite)}`;
      etiqueta = <span className="etiqueta etiqueta--rojo">Vencido</span>;
    }

    return (
      <IonItem key={p.id}>
        <IonLabel>
          <h2 className="pago__concepto">
            {nombreDelConcepto(p.concepto)} {clavePeriodo(p.periodoId)}
          </h2>
          <p className={vencido ? 'pago__vencido' : ''}>{detalle}</p>
        </IonLabel>
        <div slot="end" className="pago__lado">
          <span className="pago__monto">{dinero(p.monto)}</span>
          {etiqueta}
        </div>
      </IonItem>
    );
  }

  let contenido;
  if (cargando || periodos.cargando) {
    contenido = <Cargando />;
  } else if (error) {
    contenido = <MensajeError mensaje={error} onReintentar={reintentar} />;
  } else if (pagos.length === 0) {
    contenido = <Vacio titulo="No tienes cargos" texto="Tus cargos aparecen cuando control escolar abre un período." />;
  } else {
    // Por pagar: lo vencido y lo más próximo a vencer arriba. Pagados: lo más reciente arriba.
    const porPagar = pagos
      .filter((p) => p.estado === 'pendiente')
      .sort((a, b) => new Date(a.fechaLimite).getTime() - new Date(b.fechaLimite).getTime());
    const pagados = pagos
      .filter((p) => p.estado === 'pagado')
      .sort((a, b) => new Date(b.fechaLimite).getTime() - new Date(a.fechaLimite).getTime());

    let total = 0;
    let hayVencidos = false;
    for (const p of porPagar) {
      total += p.monto;
      if (estaVencido(p)) hayVencidos = true;
    }

    let resumen = <p className="pagos__nota">Estás al corriente.</p>;
    if (hayVencidos) {
      resumen = (
        <p className="mensaje mensaje--error">
          Tienes un pago vencido. Mientras no lo pagues no puedes inscribir materias.
        </p>
      );
    } else if (total > 0) {
      resumen = <p className="pagos__nota">Para pagar, entra al portal.</p>;
    }

    contenido = (
      <>
        <div className="pagos__resumen">
          <p className="pagos__etiqueta">Total por pagar</p>
          <p className="pagos__total">{dinero(total)}</p>
          {resumen}
        </div>

        {porPagar.length > 0 && (
          <>
            <h2 className="seccion">Por pagar</h2>
            <IonList inset>{porPagar.map(renglon)}</IonList>
          </>
        )}

        {pagados.length > 0 && (
          <>
            <h2 className="seccion">Pagados</h2>
            <IonList inset>{pagados.map(renglon)}</IonList>
          </>
        )}
      </>
    );
  }

  return (
    <IonPage>
      <Encabezado titulo="Pagos" />
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={recargar}>
          <IonRefresherContent />
        </IonRefresher>

        {contenido}
      </IonContent>
    </IonPage>
  );
}
