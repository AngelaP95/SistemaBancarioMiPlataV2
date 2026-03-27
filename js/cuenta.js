//Clase padre cuenta
// js/cuenta.js

const EstadoCuenta = {
  ACTIVA: 'ACTIVA',
  INACTIVA: 'INACTIVA',
  BLOQUEADA: 'BLOQUEADA',
  CERRADA: 'CERRADA'
};

// Clase abstracta Cuenta
class Cuenta {
  constructor(numeroCuenta, propietario, saldo = 0, fechaApertura = new Date(), estado = EstadoCuenta.ACTIVA) {
    if (this.constructor === Cuenta) {
      throw new Error('Cuenta es abstracta y no se puede instanciar directamente');
    }

    this.numeroCuenta = numeroCuenta;
    this.propietario = propietario; // objeto Cliente o id
    this.saldo = Number(saldo);
    this.fechaApertura = new Date(fechaApertura);
    this.estado = estado;
    this.movimientos = [];
  }

  consultarSaldo() {
    return this.saldo;
  }

  consignar(monto) {
    this._validarEstado();
    this._validarMontoPositivo(monto);

    this.saldo += Number(monto);
    const m = new Movimiento('CONSIGNACION', monto, `Consignación en cuenta ${this.numeroCuenta}`, null, this.numeroCuenta);
    this.registrarMovimiento(m);
    return this.saldo;
  }

  retirar(monto) {
    this._validarEstado();
    this._validarMontoPositivo(monto);
    throw new Error('Método retirar() debe implementarse en subclase');
  }

  transferir(destinoCuenta, monto) {
    this._validarEstado();
    this._validarMontoPositivo(monto);
    throw new Error('Método transferir() debe implementarse en subclase');
  }

  obtenerMovimientos() {
    return [...this.movimientos];
  }
// Método para registrar un movimiento en la cuenta y validar que sea una instancia de Movimiento
  registrarMovimiento(movimiento) {
    if (!(movimiento instanceof Movimiento)) {
      throw new Error('Movimiento inválido');
    }
    this.movimientos.push(movimiento);
  }
// Métodos privados para validar estado de la cuenta y monto positivo
  _validarEstado() {
    if (this.estado !== EstadoCuenta.ACTIVA) {
      throw new Error(`Cuenta no activa: ${this.estado}`);
    }
  }
// Método privado para validar que el monto sea un número positivo  

  _validarMontoPositivo(monto) {
    if (typeof monto !== 'number' || isNaN(monto) || monto <= 0) {
      throw new Error('El monto debe ser un número positivo');
    }
  }
// Método para cambiar el estado de la cuenta con validación

  cambiarEstado(nuevoEstado) {
    if (!Object.values(EstadoCuenta).includes(nuevoEstado)) {
      throw new Error('Estado de cuenta inválido');
    }
    this.estado = nuevoEstado;
  }
}
// Exportar la clase Cuenta y el enum EstadoCuenta
export { Cuenta, EstadoCuenta };






