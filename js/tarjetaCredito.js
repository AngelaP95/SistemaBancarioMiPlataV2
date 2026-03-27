// js/tarjetaCredito.js
import { Cuenta, EstadoCuenta } from './cuenta.js'
import { Movimiento, TipoMovimiento } from './movimiento.js'

// Subclase TarjetaCredito que hereda de Cuenta

class TarjetaCredito extends Cuenta {
  constructor(
    numeroCuenta,
    propietario,
    cupo = 0,
    deuda = 0,
    numeroCuotas = 0,
    fechaApertura = new Date(),
    estado = EstadoCuenta.ACTIVA
  ) {
    super(numeroCuenta, propietario, 0, fechaApertura, estado)
    this.cupo = Number(cupo) // Límite de crédito asignado por el banco
    this.deuda = Number(deuda) // Deuda actual acumulada
    this.numeroCuotas = Number(numeroCuotas) // Cuotas de la última compra
  }

  // Método para obtener saldo disponible (cupo - deuda)
  consultarSaldoDisponible() {
    return this.cupo - this.deuda
  }

  // Retirar: uso de tarjeta (genera deuda con cuotas e intereses según plazo)
  retirar(monto, cuotas = 1) {
    this._validarEstado()
    this._validarMontoPositivo(monto)

    if (!Number.isInteger(cuotas) || cuotas < 1) {
      throw new Error('Número de cuotas inválido')
    }

    const disponible = this.consultarSaldoDisponible()
    if (monto > disponible) {
      throw new Error('Cupo insuficiente para este retiro')
    }

    // Calcular tasa de interés mensual según número de cuotas
    const tasaMensual = this.calcularTasa(cuotas)

    // Capital original para el retiro
    const capitalOriginal = Number(monto)

    // Calcular cuota mensual usando la fórmula: Cuota = (Capital × tasa) / (1 - (1 + tasa)^(-n))
    const cuotaMensual = this._calcularCuotaConFormula(capitalOriginal, tasaMensual, cuotas)

    // Deuda total = cuota mensual × número de cuotas
    const deudaTotal = cuotaMensual * cuotas

    this.deuda += deudaTotal
    this.numeroCuotas = cuotas

    const m = new Movimiento(
      TipoMovimiento.RETIRO,
      capitalOriginal,
      `Retiro en ${cuotas} cuota(s) - Tarjeta ${this.numeroCuenta}`,
      this.numeroCuenta,
      null
    )
    this.registrarMovimiento(m)

    return {
      montoOriginal: Number(capitalOriginal.toFixed(2)),
      tasaMensual: (tasaMensual * 100).toFixed(2) + '%',
      numeroCuotas: cuotas,
      cuotaMensual: Number(cuotaMensual.toFixed(2)),
      deudaTotal: Number(deudaTotal.toFixed(2)),
      saldoDisponible: Number(this.consultarSaldoDisponible().toFixed(2))
    }
  }

  // Comprar: genera deuda con cuotas e intereses según plazo
  comprar(monto, cuotas = 1) {
    this._validarEstado()
    this._validarMontoPositivo(monto)

    if (!Number.isInteger(cuotas) || cuotas < 1) {
      throw new Error('Número de cuotas inválido')
    }

    const disponible = this.consultarSaldoDisponible()
    if (monto > disponible) {
      throw new Error('Cupo insuficiente para esta compra')
    }

    // Calcular tasa de interés mensual según número de cuotas
    const tasaMensual = this.calcularTasa(cuotas)

    // Capital original para la compra
    const capitalOriginal = Number(monto)

    // Calcular cuota mensual usando la fórmula: Cuota = (Capital × tasa) / (1 - (1 + tasa)^(-n))
    const cuotaMensual = this._calcularCuotaConFormula(capitalOriginal, tasaMensual, cuotas)

    // Deuda total = cuota mensual × número de cuotas
    const deudaTotal = cuotaMensual * cuotas

    this.deuda += deudaTotal
    this.numeroCuotas = cuotas

    const m = new Movimiento(
      TipoMovimiento.PAGO_TC,
      capitalOriginal,
      `Compra en ${cuotas} cuota(s) - Tarjeta ${this.numeroCuenta}`,
      this.numeroCuenta,
      null
    )
    this.registrarMovimiento(m)

    return {
      montoOriginal: Number(capitalOriginal.toFixed(2)),
      tasaMensual: (tasaMensual * 100).toFixed(2) + '%',
      numeroCuotas: cuotas,
      cuotaMensual: Number(cuotaMensual.toFixed(2)),
      deudaTotal: Number(deudaTotal.toFixed(2)),
      saldoDisponible: Number(this.consultarSaldoDisponible().toFixed(2))
    }
  }

  // Pagar: disminuye deuda actual
  pagar(monto) {
    this._validarEstado()
    this._validarMontoPositivo(monto)

    if (monto > this.deuda) {
      throw new Error(`Pago excede deuda actual (${this.deuda})`)
    }

    this.deuda -= Number(monto)
    const m = new Movimiento(
      TipoMovimiento.CONSIGNACION,
      monto,
      `Pago de tarjeta de crédito ${this.numeroCuenta}`,
      null,
      this.numeroCuenta
    )
    this.registrarMovimiento(m)

    return {
      montoPagado: monto,
      deudaRestante: Number(this.deuda.toFixed(2)),
      saldoDisponible: Number(this.consultarSaldoDisponible().toFixed(2))
    }
  }

  // Calcular tasa de interés mensual según tabla de tasas
  calcularTasa(cuotas) {
    if (cuotas <= 2) {
      return 0.0 // 0% - Sin interés
    } else if (cuotas >= 3 && cuotas <= 6) {
      return 0.019 // 1.9% mensual - Interés moderado
    } else if (cuotas >= 7) {
      return 0.023 // 2.3% mensual - Interés alto
    }
  }

  // Calcular cuota mensual usando fórmula: Cuota = (Capital × tasa) / (1 - (1 + tasa)^(-n))
  _calcularCuotaConFormula(capital, tasaMensual, numeroCuotas) {
    // Si no hay interés (0%), la cuota es simplemente capital / cuotas
    if (tasaMensual === 0) {
      return capital / numeroCuotas
    }

    // Aplicar fórmula de cuota con interés compuesto
    const numerador = capital * tasaMensual
    const denominador = 1 - Math.pow(1 + tasaMensual, -numeroCuotas)
    return numerador / denominador
  }

  // Calcular cuota mensual a pagar (información)
  calcularCuotaMensual() {
    if (this.numeroCuotas <= 0 || this.deuda <= 0) return 0
    return this.deuda / this.numeroCuotas
  }

  // Transferir: no permitido en tarjeta de crédito
  transferir(destinoCuenta, monto) {
    throw new Error('Transferencias no permitidas desde tarjeta de crédito')
  }

  // Validar que la cuenta destino es válida
  validarDestino(cuenta) {
    return cuenta instanceof Cuenta && cuenta.estado === EstadoCuenta.ACTIVA
  }

  // Obtener estado actual de la tarjeta
  obtenerEstadoTarjeta() {
    return {
      numeroCuenta: this.numeroCuenta,
      cupoTotal: Number(this.cupo.toFixed(2)),
      deudaActual: Number(this.deuda.toFixed(2)),
      saldoDisponible: Number(this.consultarSaldoDisponible().toFixed(2)),
      numeroCuotas: this.numeroCuotas,
      cuotaMensual: Number(this.calcularCuotaMensual().toFixed(2)),
      porcentajeUso: Number(((this.deuda / this.cupo) * 100).toFixed(2)) + '%',
      estado: this.estado
    }
  }
}

export { TarjetaCredito }