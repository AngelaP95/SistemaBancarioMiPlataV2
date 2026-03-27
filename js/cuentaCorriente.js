//Clase cuenta corriente que hereda de cuenta
// js/cuentaCorriente.js
import { Cuenta, EstadoCuenta } from './cuenta.js'
import { Movimiento, TipoMovimiento } from './movimiento.js'

class CuentaCorriente extends Cuenta {
  constructor(
    numeroCuenta,
    propietario,
    saldo = 0,
    fechaApertura = new Date(),
    estado = EstadoCuenta.ACTIVA,
    limiteSobregiro = this.saldo * 0.2     // 20% del saldo como límite de sobregiro
  ) {
    super(numeroCuenta, propietario, saldo, fechaApertura, estado)
    this.limiteSobregiro = Number(limiteSobregiro)
  }
// Método para calcular el límite de sobregiro disponible
  calcularLimiteSobregiro() {
    return this.saldo + this.limiteSobregiro
  }
// Implementar el método retirar para cuenta corriente con validación de sobregiro
  retirar(monto) {
    this._validarEstado()
    this._validarMontoPositivo(monto)

    const maximoUsable = this.calcularLimiteSobregiro()
    if (monto > maximoUsable) {
      throw new Error('Límite de sobregiro excedido')
    }

    this.saldo -= Number(monto)
    const m = new Movimiento(
      TipoMovimiento.RETIRO,
      monto,
      `Retiro cuenta corriente ${this.numeroCuenta}`,
      this.numeroCuenta,
      null
    )
    this.registrarMovimiento(m)
    return this.saldo
  }
// Implementar el método transferir para cuenta corriente con validación de sobregiro y destino

  transferir(destinoCuenta, monto) {
    this._validarEstado()
    this._validarMontoPositivo(monto)
    if (!this.validarDestino(destinoCuenta)) {
      throw new Error('Destino de transferencia inválido')
    }
// Validar que el monto a transferir no exceda el límite de sobregiro disponible
    const maximoUsable = this.calcularLimiteSobregiro()
    if (monto > maximoUsable) {
      throw new Error('Límite de sobregiro excedido para transferencia')
    }

    this.saldo -= Number(monto)
    const m = new Movimiento(
      TipoMovimiento.TRANSFERENCIA_OUT,
      monto,
      `Transferencia desde ${this.numeroCuenta} a ${destinoCuenta.numeroCuenta}`,
      this.numeroCuenta,
      destinoCuenta.numeroCuenta
    )
   // 
    this.registrarMovimiento(m)

    destinoCuenta.saldo += Number(monto)
    const mIn = new Movimiento(
      TipoMovimiento.TRANSFERENCIA_IN,
      monto,
      `Transferencia recibida en ${destinoCuenta.numeroCuenta} desde ${this.numeroCuenta}`,
      this.numeroCuenta,
      destinoCuenta.numeroCuenta
    )
    destinoCuenta.registrarMovimiento(mIn)

    return this.saldo
  }

  // Método para validar que la cuenta destino es una instancia de Cuenta y está activa 
  validarDestino(cuenta) {
    return cuenta instanceof Cuenta && cuenta.estado === EstadoCuenta.ACTIVA
  }

}

export { CuentaCorriente }