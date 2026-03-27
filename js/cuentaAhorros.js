//Subclase cuenta ahorros que hereda de cuenta
class CuentaAhorros extends Cuenta {
    constructor(numeroCuenta, propietario, saldo = 0, fechaApertura = new Date(), estado = EstadoCuenta.ACTIVA) {
        super(numeroCuenta, propietario, saldo, fechaApertura, estado);

    }    
    //Atributo tasa de interes para cuenta de ahorros, tasa de interes 1.5% mensual
    tasaInteres = 0.015; 
       
    // Implementar el método retirar para cuenta de ahorros
    retirar(monto) {
        this._validarEstado();  
        this._validarMontoPositivo(monto);
        if (monto > this.saldo) {
            throw new Error('Fondos insuficientes');
        }   
        this.saldo -= Number(monto);
        const m = new Movimiento('RETIRO', monto, `Retiro de cuenta ${this.numeroCuenta}`, null, this.numeroCuenta);
        this.registrarMovimiento(m);
        return this.saldo;
    }   
    // Implementar el método transferir para cuenta de ahorros
    transferir(destinoCuenta, monto) {
        this._validarEstado();  
        this._validarMontoPositivo(monto);
        if (monto > this.saldo) {
            throw new Error('Fondos insuficientes');
        }   
        this.saldo -= Number(monto);
        const m = new Movimiento('TRANSFERENCIA', monto, `Transferencia desde cuenta ${this.numeroCuenta}`, destinoCuenta, this.numeroCuenta);
        this.registrarMovimiento(m);
        return this.saldo;
    } 
    // Método para calcular y aplicar intereses mensuales a la cuenta de ahorros
    aplicarIntereses() {
        this._validarEstado();  
        const intereses = this.saldo * this.tasaInteres;
        this.saldo += intereses;
        const m = new Movimiento('INTERESES', intereses, `Aplicación de intereses a cuenta ${this.numeroCuenta}`, null, this.numeroCuenta);
        this.registrarMovimiento(m);
        return this.saldo;
    }  
        
}
// Exportar la clase CuentaAhorros
export { CuentaAhorros };       
